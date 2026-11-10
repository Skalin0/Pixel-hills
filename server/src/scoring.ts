// Seeded shuffle and scoring. The same seed always produces the same order,
// which is what makes a pre/post comparison reproducible.

export interface ScorableQuestion {
  id: string
  choices: string[]
  correctIndex: number
}

export interface AttemptOrder {
  questionIds: string[]
  optionOrders: Record<string, number[]>
}

export interface AnswerInput {
  questionId: string
  choicePosition: number
}

export interface ScoredAnswer {
  questionId: string
  selectedIndex: number
  correct: boolean
}

export function hashSeed(seed: string): number {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1))
    const current = copy[i]
    const swap = copy[j]
    if (current === undefined || swap === undefined) continue
    copy[i] = swap
    copy[j] = current
  }
  return copy
}

export function buildAttemptOrder(questions: readonly ScorableQuestion[], seed: string): AttemptOrder {
  const random = mulberry32(hashSeed(seed))
  const questionIds = shuffle(questions.map((question) => question.id), random)
  const byId = new Map(questions.map((question) => [question.id, question]))
  const optionOrders: Record<string, number[]> = {}
  for (const id of questionIds) {
    const question = byId.get(id)
    if (!question) throw new Error(`Missing question ${id}.`)
    optionOrders[id] = shuffle(question.choices.map((_, index) => index), random)
  }
  return { questionIds, optionOrders }
}

export function scoreAnswers(
  questions: readonly ScorableQuestion[],
  optionOrders: Record<string, number[]>,
  responses: readonly AnswerInput[],
): { score: number; max: number; rows: ScoredAnswer[] } {
  const byId = new Map(questions.map((question) => [question.id, question]))
  const seen = new Set<string>()
  const rows: ScoredAnswer[] = []

  for (const response of responses) {
    if (seen.has(response.questionId)) {
      throw new Error('Each question can be answered only once.')
    }
    seen.add(response.questionId)
    const question = byId.get(response.questionId)
    const order = optionOrders[response.questionId]
    if (!question || !order) throw new Error('That question is not part of this attempt.')
    if (!Number.isInteger(response.choicePosition) || response.choicePosition < 0 || response.choicePosition >= order.length) {
      throw new Error('Choose one of the shown options.')
    }
    const selectedIndex = order[response.choicePosition]
    if (selectedIndex === undefined) throw new Error('Choose one of the shown options.')
    rows.push({
      questionId: question.id,
      selectedIndex,
      correct: selectedIndex === question.correctIndex,
    })
  }

  if (rows.length !== questions.length) {
    throw new Error('Answer every question before submitting.')
  }

  return {
    score: rows.filter((row) => row.correct).length,
    max: questions.length,
    rows,
  }
}
