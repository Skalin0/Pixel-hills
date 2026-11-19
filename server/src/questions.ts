import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import type { QuestionTopic } from '../../shared/domain.ts'
import { QUESTION_TOPICS } from '../../shared/domain.ts'
import { ContentError } from './content.ts'

const topicIds = QUESTION_TOPICS.map((topic) => topic.id) as [QuestionTopic, ...QuestionTopic[]]

const ANSWER_KEY_FILE = 'answer-key.json'

const questionSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/, 'Question ids use lowercase letters, numbers, and dashes.').max(40),
    prompt: z.string().trim().min(1).max(600),
    choices: z.array(z.string().trim().min(1).max(240)).min(2).max(6),
  })
  .strict()

const answerKeySchema = z.record(
  z.string(),
  z
    .object({
      correctIndex: z.number().int().min(0),
      explanation: z.string().trim().max(600).optional(),
    })
    .strict(),
)

const fileSchema = z.object({
  topic: z.enum(topicIds),
  placeholder: z.boolean().optional(),
  questions: z.array(questionSchema).min(1).max(100),
})

export interface BankQuestion {
  id: string
  topic: QuestionTopic
  prompt: string
  choices: string[]
  correctIndex: number
  explanation?: string
}

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as unknown
  } catch {
    throw new ContentError('A question bank file could not be read.')
  }
}

function loadAnswerKey(dir: string): Map<string, { correctIndex: number; explanation?: string }> {
  let parsed: unknown
  try {
    parsed = JSON.parse(readFileSync(join(dir, ANSWER_KEY_FILE), 'utf8')) as unknown
  } catch {
    throw new ContentError('The server answer key is missing.')
  }
  const key = answerKeySchema.safeParse(parsed)
  if (!key.success) throw new ContentError('The server answer key does not match the expected shape.')
  return new Map(Object.entries(key.data))
}

export function loadQuestionBank(contentDir: string): BankQuestion[] {
  const dir = join(contentDir, 'questions')
  let files: string[]
  try {
    files = readdirSync(dir)
      .filter((name) => name.endsWith('.json') && name !== ANSWER_KEY_FILE)
      .sort()
  } catch {
    throw new ContentError('The questions folder is missing.')
  }
  if (files.length === 0) throw new ContentError('Add at least one question bank file.')

  const answers = loadAnswerKey(dir)
  const questions: BankQuestion[] = []
  const seen = new Set<string>()
  for (const file of files) {
    const parsed = fileSchema.safeParse(readJson(join(dir, file)))
    if (!parsed.success) {
      throw new ContentError(`${file} does not match the question bank shape.`)
    }
    for (const question of parsed.data.questions) {
      if (seen.has(question.id)) throw new ContentError(`Question id ${question.id} is used more than once.`)
      seen.add(question.id)
      const answer = answers.get(question.id)
      if (!answer || answer.correctIndex >= question.choices.length) {
        throw new ContentError(`Question ${question.id} has no answer on the server.`)
      }
      questions.push({
        id: question.id,
        topic: parsed.data.topic,
        prompt: question.prompt,
        choices: question.choices,
        correctIndex: answer.correctIndex,
        ...(answer.explanation ? { explanation: answer.explanation } : {}),
      })
    }
  }
  return questions
}

export function questionsByIds(bank: readonly BankQuestion[], ids: readonly string[]): BankQuestion[] {
  const byId = new Map(bank.map((question) => [question.id, question]))
  return ids.map((id) => {
    const question = byId.get(id)
    if (!question) throw new ContentError('A saved question is no longer in the bank.')
    return question
  })
}
