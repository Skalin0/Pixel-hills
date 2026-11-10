import { randomBytes, randomUUID } from 'node:crypto'
import type { QuestionTopic, TestKind } from '../../shared/domain.ts'
import { ContentError } from './content.ts'
import type { Sqlite } from './db.ts'
import { questionsByIds, type BankQuestion } from './questions.ts'
import { asRecord } from './rows.ts'
import { buildAttemptOrder, scoreAnswers, type AnswerInput } from './scoring.ts'

export class TestRuleError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'TestRuleError'
    this.status = status
    this.code = code
  }
}

export interface AttemptRecord {
  id: string
  participantId: string
  kind: TestKind
  topic: QuestionTopic | null
  shuffleSeed: string
  questionIds: string[]
  optionOrders: Record<string, number[]>
  startedAt: number
  submittedAt: number | null
  durationMs: number | null
  score: number | null
  scoreMax: number | null
}

interface StoredAnswer {
  questionId: string
  selectedIndex: number
}

function text(row: Record<string, unknown>, key: string): string {
  const value = row[key]
  if (typeof value !== 'string') throw new Error(`Expected text in column ${key}.`)
  return value
}

function integer(row: Record<string, unknown>, key: string): number {
  const value = row[key]
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new Error(`Expected a number in column ${key}.`)
  return value
}

function nullableInteger(row: Record<string, unknown>, key: string): number | null {
  const value = row[key]
  if (value === null) return null
  return integer(row, key)
}

function parseStringList(raw: string): string[] {
  const parsed = JSON.parse(raw) as unknown
  if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== 'string')) {
    throw new Error('Stored question order is not valid.')
  }
  return parsed
}

function parseOptionOrders(raw: string): Record<string, number[]> {
  const parsed = JSON.parse(raw) as unknown
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Stored option order is not valid.')
  }
  const orders: Record<string, number[]> = {}
  for (const [key, value] of Object.entries(parsed)) {
    if (!Array.isArray(value)) throw new Error('Stored option order is not valid.')
    const indexes: number[] = []
    for (const item of value) {
      if (typeof item !== 'number') throw new Error('Stored option order is not valid.')
      indexes.push(item)
    }
    orders[key] = indexes
  }
  return orders
}

function asKind(value: unknown): TestKind {
  if (value === 'pre' || value === 'post' || value === 'practice') return value
  throw new Error('Stored test kind is not valid.')
}

function asTopic(value: unknown): QuestionTopic | null {
  if (value === null) return null
  if (value === 'chemical-reactions' || value === 'projectile-motion' || value === 'human-body-systems') return value
  throw new Error('Stored topic is not valid.')
}

function rowToAttempt(value: unknown): AttemptRecord {
  const row = asRecord(value)
  return {
    id: text(row, 'id'),
    participantId: text(row, 'participant_id'),
    kind: asKind(row.kind),
    topic: asTopic(row.topic),
    shuffleSeed: text(row, 'shuffle_seed'),
    questionIds: parseStringList(text(row, 'question_order_json')),
    optionOrders: parseOptionOrders(text(row, 'option_orders_json')),
    startedAt: integer(row, 'started_at'),
    submittedAt: nullableInteger(row, 'submitted_at'),
    durationMs: nullableInteger(row, 'duration_ms'),
    score: nullableInteger(row, 'score'),
    scoreMax: nullableInteger(row, 'score_max'),
  }
}

const ATTEMPT_COLUMNS = `
  id, participant_id, kind, topic, shuffle_seed, question_order_json, option_orders_json,
  started_at, submitted_at, duration_ms, score, score_max
`

export function findAttempt(db: Sqlite, id: string): AttemptRecord | null {
  const row = db.prepare(`SELECT ${ATTEMPT_COLUMNS} FROM test_attempts WHERE id = ?`).get(id)
  return row === undefined ? null : rowToAttempt(row)
}

export function findFormalAttempt(db: Sqlite, participantId: string, kind: 'pre' | 'post'): AttemptRecord | null {
  const row = db
    .prepare(`SELECT ${ATTEMPT_COLUMNS} FROM test_attempts WHERE participant_id = ? AND kind = ?`)
    .get(participantId, kind)
  return row === undefined ? null : rowToAttempt(row)
}

function isUniqueConstraint(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && err.code === 'SQLITE_CONSTRAINT_UNIQUE'
}

function insertAttempt(
  db: Sqlite,
  input: {
    participantId: string
    kind: TestKind
    topic: QuestionTopic | null
    questions: readonly BankQuestion[]
  },
): AttemptRecord {
  const seed = randomBytes(8).toString('hex')
  const order = buildAttemptOrder(input.questions, seed)
  const id = randomUUID()
  db.prepare(
    `INSERT INTO test_attempts (
      id, participant_id, kind, topic, shuffle_seed, question_order_json, option_orders_json, started_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    input.participantId,
    input.kind,
    input.topic,
    seed,
    JSON.stringify(order.questionIds),
    JSON.stringify(order.optionOrders),
    Date.now(),
  )
  const created = findAttempt(db, id)
  if (!created) throw new Error('Test attempt insert did not persist.')
  return created
}

export function startAttempt(
  db: Sqlite,
  input: {
    participantId: string
    kind: TestKind
    topic: QuestionTopic | null
    bank: readonly BankQuestion[]
  },
): AttemptRecord {
  if (input.kind === 'practice') {
    const questions = input.topic ? input.bank.filter((question) => question.topic === input.topic) : [...input.bank]
    if (questions.length === 0) throw new TestRuleError(400, 'empty_topic', 'That topic has no questions.')
    return insertAttempt(db, { ...input, questions })
  }

  const existing = findFormalAttempt(db, input.participantId, input.kind)
  if (existing?.submittedAt !== null && existing) {
    throw new TestRuleError(409, 'already_submitted', 'This test has already been submitted.')
  }
  if (existing) return existing

  if (input.kind === 'post') {
    const pre = findFormalAttempt(db, input.participantId, 'pre')
    if (!pre?.submittedAt) {
      throw new TestRuleError(403, 'post_locked', 'Submit the pre-test before the post-test.')
    }
    let questions: BankQuestion[]
    try {
      questions = questionsByIds(input.bank, pre.questionIds)
    } catch (err) {
      if (err instanceof ContentError) {
        throw new TestRuleError(409, 'bank_changed', err.message)
      }
      throw err
    }
    try {
      return insertAttempt(db, { ...input, topic: null, questions })
    } catch (err) {
      if (!isUniqueConstraint(err)) throw err
      const raced = findFormalAttempt(db, input.participantId, 'post')
      if (!raced) throw err
      return raced
    }
  }

  try {
    return insertAttempt(db, { ...input, topic: null, questions: [...input.bank] })
  } catch (err) {
    if (!isUniqueConstraint(err)) throw err
    const raced = findFormalAttempt(db, input.participantId, 'pre')
    if (!raced) throw err
    return raced
  }
}

export function attemptQuestions(bank: readonly BankQuestion[], attempt: AttemptRecord): BankQuestion[] {
  return questionsByIds(bank, attempt.questionIds)
}

export function listSavedAnswers(db: Sqlite, attemptId: string): StoredAnswer[] {
  return db
    .prepare('SELECT question_id, selected_index FROM test_answers WHERE attempt_id = ?')
    .all(attemptId)
    .map((value) => {
      const row = asRecord(value)
      return { questionId: text(row, 'question_id'), selectedIndex: integer(row, 'selected_index') }
    })
}

export function choicePosition(attempt: AttemptRecord, questionId: string, selectedIndex: number): number | null {
  const order = attempt.optionOrders[questionId]
  if (!order) return null
  const position = order.indexOf(selectedIndex)
  return position >= 0 ? position : null
}

export function saveChoice(
  db: Sqlite,
  attempt: AttemptRecord,
  questionId: string,
  choicePositionValue: number,
): void {
  if (attempt.submittedAt !== null) {
    throw new TestRuleError(409, 'already_submitted', 'This test has already been submitted.')
  }
  const order = attempt.optionOrders[questionId]
  if (!order || choicePositionValue < 0 || choicePositionValue >= order.length) {
    throw new TestRuleError(400, 'bad_choice', 'Choose one of the shown options.')
  }
  const selectedIndex = order[choicePositionValue]
  if (selectedIndex === undefined) throw new TestRuleError(400, 'bad_choice', 'Choose one of the shown options.')
  db.prepare(
    `INSERT INTO test_answers (attempt_id, question_id, selected_index, correct)
     VALUES (?, ?, ?, NULL)
     ON CONFLICT (attempt_id, question_id) DO UPDATE SET selected_index = excluded.selected_index`,
  ).run(attempt.id, questionId, selectedIndex)
}

export function submitAttempt(
  db: Sqlite,
  attempt: AttemptRecord,
  questions: readonly BankQuestion[],
  responses: readonly AnswerInput[],
): { score: number; max: number } {
  if (attempt.submittedAt !== null) {
    throw new TestRuleError(409, 'already_submitted', 'This test has already been submitted.')
  }
  const scored = scoreAnswers(questions, attempt.optionOrders, responses)
  const submittedAt = Date.now()
  const run = db.transaction(() => {
    db.prepare('DELETE FROM test_answers WHERE attempt_id = ?').run(attempt.id)
    const insert = db.prepare(
      'INSERT INTO test_answers (attempt_id, question_id, selected_index, correct) VALUES (?, ?, ?, ?)',
    )
    for (const row of scored.rows) {
      insert.run(attempt.id, row.questionId, row.selectedIndex, row.correct ? 1 : 0)
    }
    const result = db
      .prepare(
        `UPDATE test_attempts
         SET submitted_at = ?, duration_ms = ?, score = ?, score_max = ?
         WHERE id = ? AND submitted_at IS NULL`,
      )
      .run(submittedAt, submittedAt - attempt.startedAt, scored.score, scored.max, attempt.id)
    if (result.changes !== 1) {
      throw new TestRuleError(409, 'already_submitted', 'This test has already been submitted.')
    }
  })
  run.immediate()
  return { score: scored.score, max: scored.max }
}

export function responsesFromStored(attempt: AttemptRecord, stored: readonly StoredAnswer[]): AnswerInput[] {
  return stored.map((answer) => {
    const position = choicePosition(attempt, answer.questionId, answer.selectedIndex)
    if (position === null) throw new TestRuleError(400, 'bad_choice', 'A saved answer no longer matches this attempt.')
    return { questionId: answer.questionId, choicePosition: position }
  })
}
