import { ApiError, apiRequest } from '../api/client'
import type { QuestionTopic, TestKind } from '../../shared/domain'

export interface TestQuestion {
  id: string
  topic: QuestionTopic
  prompt: string
  choices: Array<{ position: number; text: string }>
}

export interface OpenAttempt {
  id: string
  kind: TestKind
  topic: QuestionTopic | null
  submitted: false
  questions: TestQuestion[]
  answers: Array<{ questionId: string; choicePosition: number }>
}

export interface ClosedAttempt {
  id: string
  kind: TestKind
  submitted: true
  score?: number
  max?: number
}

export type AttemptView = OpenAttempt | ClosedAttempt

export interface TestStatus {
  pre: { state: 'not_started' | 'in_progress' | 'submitted'; attemptId: string | null }
  post: { state: 'locked' | 'not_started' | 'in_progress' | 'submitted'; attemptId: string | null }
  practiceTopics: Array<{ id: QuestionTopic; label: string; questionCount: number }>
  allQuestionCount: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isKind(value: unknown): value is TestKind {
  return value === 'pre' || value === 'post' || value === 'practice'
}

export async function fetchTestStatus(): Promise<TestStatus> {
  const data = await apiRequest('/api/tests/status')
  if (!isRecord(data) || !isRecord(data.pre) || !isRecord(data.post) || !Array.isArray(data.practiceTopics)) {
    throw new ApiError(500, 'The test list could not be read.')
  }
  const state = (value: Record<string, unknown>, allowLocked: boolean) => {
    const name = value.state
    const allowed = allowLocked
      ? ['locked', 'not_started', 'in_progress', 'submitted']
      : ['not_started', 'in_progress', 'submitted']
    if (typeof name !== 'string' || !allowed.includes(name)) {
      throw new ApiError(500, 'The test list could not be read.')
    }
    return {
      state: name as TestStatus['pre']['state'] | TestStatus['post']['state'],
      attemptId: typeof value.attemptId === 'string' ? value.attemptId : null,
    }
  }
  return {
    pre: state(data.pre, false) as TestStatus['pre'],
    post: state(data.post, true) as TestStatus['post'],
    practiceTopics: data.practiceTopics.map((topic) => {
      if (
        !isRecord(topic) ||
        (topic.id !== 'chemical-reactions' && topic.id !== 'projectile-motion' && topic.id !== 'human-body-systems') ||
        typeof topic.label !== 'string' ||
        typeof topic.questionCount !== 'number'
      ) {
        throw new ApiError(500, 'The test list could not be read.')
      }
      return { id: topic.id, label: topic.label, questionCount: topic.questionCount }
    }),
    allQuestionCount: typeof data.allQuestionCount === 'number' ? data.allQuestionCount : 0,
  }
}

export async function startTest(kind: 'pre' | 'post'): Promise<string>
export async function startTest(kind: 'practice', topic?: QuestionTopic): Promise<string>
export async function startTest(kind: TestKind, topic?: QuestionTopic): Promise<string> {
  const data = await apiRequest('/api/tests/start', {
    method: 'POST',
    body: JSON.stringify(kind === 'practice' ? { kind, topic } : { kind }),
  })
  if (!isRecord(data) || typeof data.attemptId !== 'string') {
    throw new ApiError(500, 'The test could not be started.')
  }
  return data.attemptId
}

function parseQuestion(value: unknown): TestQuestion {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    (value.topic !== 'chemical-reactions' && value.topic !== 'projectile-motion' && value.topic !== 'human-body-systems') ||
    typeof value.prompt !== 'string' ||
    !Array.isArray(value.choices)
  ) {
    throw new ApiError(500, 'The test could not be read.')
  }
  return {
    id: value.id,
    topic: value.topic,
    prompt: value.prompt,
    choices: value.choices.map((choice) => {
      if (!isRecord(choice) || typeof choice.position !== 'number' || typeof choice.text !== 'string') {
        throw new ApiError(500, 'The test could not be read.')
      }
      return { position: choice.position, text: choice.text }
    }),
  }
}

export async function fetchAttempt(id: string): Promise<AttemptView> {
  const data = await apiRequest(`/api/tests/${encodeURIComponent(id)}`)
  if (!isRecord(data) || typeof data.id !== 'string' || !isKind(data.kind) || typeof data.submitted !== 'boolean') {
    throw new ApiError(500, 'The test could not be read.')
  }
  if (data.submitted) {
    return {
      id: data.id,
      kind: data.kind,
      submitted: true,
      ...(typeof data.score === 'number' ? { score: data.score } : {}),
      ...(typeof data.max === 'number' ? { max: data.max } : {}),
    }
  }
  if (!Array.isArray(data.questions) || !Array.isArray(data.answers)) {
    throw new ApiError(500, 'The test could not be read.')
  }
  const topic =
    data.topic === 'chemical-reactions' || data.topic === 'projectile-motion' || data.topic === 'human-body-systems'
      ? data.topic
      : null
  return {
    id: data.id,
    kind: data.kind,
    topic,
    submitted: false,
    questions: data.questions.map(parseQuestion),
    answers: data.answers.map((answer) => {
      if (!isRecord(answer) || typeof answer.questionId !== 'string' || typeof answer.choicePosition !== 'number') {
        throw new ApiError(500, 'The test could not be read.')
      }
      return { questionId: answer.questionId, choicePosition: answer.choicePosition }
    }),
  }
}

export async function saveAnswer(attemptId: string, questionId: string, choicePosition: number): Promise<void> {
  await apiRequest(`/api/tests/${encodeURIComponent(attemptId)}/answers`, {
    method: 'PUT',
    body: JSON.stringify({ questionId, choicePosition }),
  })
}

export async function submitTest(
  attemptId: string,
  answers: Array<{ questionId: string; choicePosition: number }>,
): Promise<{ score?: number; max?: number }> {
  const data = await apiRequest(`/api/tests/${encodeURIComponent(attemptId)}/submit`, {
    method: 'POST',
    body: JSON.stringify({ answers }),
  })
  if (!isRecord(data) || data.submitted !== true) throw new ApiError(500, 'The test could not be submitted.')
  return {
    ...(typeof data.score === 'number' ? { score: data.score } : {}),
    ...(typeof data.max === 'number' ? { max: data.max } : {}),
  }
}
