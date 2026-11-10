import { ApiError, apiRequest } from '../api/client'
import type { StudyGroup } from '../../shared/domain'

export interface SurveyItem {
  id: string
  prompt: string
  kind: 'likert' | 'text'
  section: 'sus' | 'experience' | 'comment' | 'materials'
}

export interface LikertChoice {
  value: number
  label: string
}

export interface ReadySurvey {
  state: 'ready'
  form: StudyGroup
  title: string
  intro: string
  likert: LikertChoice[]
  items: SurveyItem[]
}

export interface ClosedSurvey {
  state: 'locked' | 'submitted'
  form: StudyGroup
  submittedAt?: number
}

export type SurveyView = ReadySurvey | ClosedSurvey

export interface SurveySummary {
  participantId: string
  group: StudyGroup
  status: 'in_progress' | 'completed'
  form: StudyGroup | null
  susScore: number | null
  submittedAt: number | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isGroup(value: unknown): value is StudyGroup {
  return value === 'lab' || value === 'control'
}

function isSection(value: unknown): value is SurveyItem['section'] {
  return value === 'sus' || value === 'experience' || value === 'comment' || value === 'materials'
}

export async function fetchSurvey(): Promise<SurveyView> {
  const data = await apiRequest('/api/survey')
  if (!isRecord(data) || !isGroup(data.form) || (data.state !== 'locked' && data.state !== 'ready' && data.state !== 'submitted')) {
    throw new ApiError(500, 'The survey could not be read.')
  }
  if (data.state !== 'ready') {
    return {
      state: data.state,
      form: data.form,
      ...(typeof data.submittedAt === 'number' ? { submittedAt: data.submittedAt } : {}),
    }
  }
  if (typeof data.title !== 'string' || typeof data.intro !== 'string' || !Array.isArray(data.likert) || !Array.isArray(data.items)) {
    throw new ApiError(500, 'The survey could not be read.')
  }
  return {
    state: 'ready',
    form: data.form,
    title: data.title,
    intro: data.intro,
    likert: data.likert.map((choice) => {
      if (!isRecord(choice) || typeof choice.value !== 'number' || typeof choice.label !== 'string') {
        throw new ApiError(500, 'The survey could not be read.')
      }
      return { value: choice.value, label: choice.label }
    }),
    items: data.items.map((item) => {
      if (
        !isRecord(item) ||
        typeof item.id !== 'string' ||
        typeof item.prompt !== 'string' ||
        (item.kind !== 'likert' && item.kind !== 'text') ||
        !isSection(item.section)
      ) {
        throw new ApiError(500, 'The survey could not be read.')
      }
      return { id: item.id, prompt: item.prompt, kind: item.kind, section: item.section }
    }),
  }
}

export async function submitSurvey(answers: Record<string, number | string>): Promise<void> {
  const data = await apiRequest('/api/survey', {
    method: 'POST',
    body: JSON.stringify({ answers }),
  })
  if (!isRecord(data) || data.submitted !== true) throw new ApiError(500, 'The survey could not be submitted.')
}

export async function fetchSurveySummaries(): Promise<SurveySummary[]> {
  const data = await apiRequest('/api/researcher/surveys')
  if (!isRecord(data) || !Array.isArray(data.surveys)) {
    throw new ApiError(500, 'The survey list could not be read.')
  }
  return data.surveys.map((value) => {
    if (
      !isRecord(value) ||
      typeof value.participantId !== 'string' ||
      !isGroup(value.group) ||
      (value.status !== 'in_progress' && value.status !== 'completed') ||
      (value.form !== null && !isGroup(value.form)) ||
      (value.susScore !== null && typeof value.susScore !== 'number') ||
      (value.submittedAt !== null && typeof value.submittedAt !== 'number')
    ) {
      throw new ApiError(500, 'The survey list could not be read.')
    }
    return {
      participantId: value.participantId,
      group: value.group,
      status: value.status,
      form: value.form,
      susScore: value.susScore,
      submittedAt: value.submittedAt,
    }
  })
}
