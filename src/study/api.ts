import { ApiError, apiRequest } from '../api/client'
import { ACTIVITY_MODULES, RESEARCH_EXPORTS, type ActivityModule, type ResearchExport, type StudyGroup, type StudyModule, type StudyStatus } from '../../shared/domain'

export interface ParticipantSelf {
  id: string
  group: StudyGroup
  status: StudyStatus
  consentVersion: string
  acceptedAt: number
}

export interface ConsentForm {
  version: string
  title: string
  paragraphs: string[]
  joinCode: 'none' | 'required' | 'closed'
}

export interface StudyMaterials {
  title: string
  intro: string
  sections: Array<{
    id: string
    title: string
    paragraphs: string[]
    images: Array<{ src: string; alt: string }>
  }>
}

export interface ResearcherParticipant {
  participantId: string
  group: StudyGroup
  assignmentMethod: 'random' | 'manual'
  assignedAt: number
  status: StudyStatus
  consent: { version: string; acceptedAt: number } | null
}

export interface TimeOnTaskRow {
  participantId: string
  group: StudyGroup
  totalMs: number
  modules: Record<ActivityModule, number>
}

export interface AssignmentPolicy {
  mode: 'random' | 'manual'
  group: StudyGroup | null
  updatedAt: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isGroup(value: unknown): value is StudyGroup {
  return value === 'lab' || value === 'control'
}

function isStatus(value: unknown): value is StudyStatus {
  return value === 'in_progress' || value === 'completed'
}

function parseParticipant(value: unknown): ParticipantSelf {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    !isGroup(value.group) ||
    !isStatus(value.status) ||
    typeof value.consentVersion !== 'string' ||
    typeof value.acceptedAt !== 'number'
  ) {
    throw new ApiError(500, 'The server sent an unexpected participant.')
  }
  return {
    id: value.id,
    group: value.group,
    status: value.status,
    consentVersion: value.consentVersion,
    acceptedAt: value.acceptedAt,
  }
}

export async function fetchStudyMe(): Promise<{ consentRequired: boolean; participant: ParticipantSelf | null }> {
  const data = await apiRequest('/api/study/me')
  if (!isRecord(data) || typeof data.consentRequired !== 'boolean') {
    throw new ApiError(500, 'The server sent an unexpected study profile.')
  }
  return {
    consentRequired: data.consentRequired,
    participant: data.participant === null ? null : parseParticipant(data.participant),
  }
}

export async function fetchConsentForm(): Promise<ConsentForm> {
  const data = await apiRequest('/api/study/consent-form')
  if (
    !isRecord(data) ||
    typeof data.version !== 'string' ||
    typeof data.title !== 'string' ||
    !Array.isArray(data.paragraphs) ||
    data.paragraphs.some((paragraph) => typeof paragraph !== 'string')
  ) {
    throw new ApiError(500, 'The consent form could not be read.')
  }
  const joinCode = data.joinCode === 'required' || data.joinCode === 'closed' ? data.joinCode : 'none'
  return { version: data.version, title: data.title, paragraphs: data.paragraphs, joinCode }
}

export async function acceptConsent(version: string, joinCode?: string): Promise<ParticipantSelf> {
  const data = await apiRequest('/api/study/consent', {
    method: 'POST',
    body: JSON.stringify(joinCode ? { version, joinCode } : { version }),
  })
  if (!isRecord(data)) throw new ApiError(500, 'The server sent an unexpected participant.')
  return parseParticipant(data.participant)
}

export async function fetchStudyMaterials(): Promise<StudyMaterials> {
  const data = await apiRequest('/api/study/materials')
  if (!isRecord(data) || typeof data.title !== 'string' || typeof data.intro !== 'string' || !Array.isArray(data.sections)) {
    throw new ApiError(500, 'The study materials could not be read.')
  }
  const sections = data.sections.map((section) => {
    if (
      !isRecord(section) ||
      typeof section.id !== 'string' ||
      typeof section.title !== 'string' ||
      !Array.isArray(section.paragraphs) ||
      section.paragraphs.some((paragraph) => typeof paragraph !== 'string') ||
      !Array.isArray(section.images)
    ) {
      throw new ApiError(500, 'The study materials could not be read.')
    }
    const images = section.images.map((image) => {
      if (!isRecord(image) || typeof image.src !== 'string' || typeof image.alt !== 'string') {
        throw new ApiError(500, 'The study materials could not be read.')
      }
      return { src: image.src, alt: image.alt }
    })
    return { id: section.id, title: section.title, paragraphs: section.paragraphs, images }
  })
  return { title: data.title, intro: data.intro, sections }
}

export type ModuleGateState = 'loading' | 'allowed' | 'control' | 'consent' | 'error'

export async function fetchModuleGate(module: StudyModule, loggedIn: boolean): Promise<Exclude<ModuleGateState, 'loading'>> {
  try {
    await apiRequest(`/api/study/modules/${module}`)
    return 'allowed'
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      // A visitor with no account may still open the public lab.
      // A logged-in student whose cookie was rejected must not.
      return loggedIn ? 'error' : 'allowed'
    }
    if (err instanceof ApiError && err.code === 'consent_required') return 'consent'
    if (err instanceof ApiError && err.code === 'control_group') return 'control'
    return loggedIn ? 'error' : 'allowed'
  }
}

export async function fetchResearchParticipants(): Promise<ResearcherParticipant[]> {
  const data = await apiRequest('/api/researcher/participants')
  if (!isRecord(data) || !Array.isArray(data.participants)) {
    throw new ApiError(500, 'The participant list could not be read.')
  }
  return data.participants.map((value) => {
    if (
      !isRecord(value) ||
      typeof value.participantId !== 'string' ||
      !isGroup(value.group) ||
      (value.assignmentMethod !== 'random' && value.assignmentMethod !== 'manual') ||
      typeof value.assignedAt !== 'number' ||
      !isStatus(value.status)
    ) {
      throw new ApiError(500, 'The participant list could not be read.')
    }
    let consent: ResearcherParticipant['consent'] = null
    if (value.consent !== null) {
      if (!isRecord(value.consent) || typeof value.consent.version !== 'string' || typeof value.consent.acceptedAt !== 'number') {
        throw new ApiError(500, 'The participant list could not be read.')
      }
      consent = { version: value.consent.version, acceptedAt: value.consent.acceptedAt }
    }
    return {
      participantId: value.participantId,
      group: value.group,
      assignmentMethod: value.assignmentMethod,
      assignedAt: value.assignedAt,
      status: value.status,
      consent,
    }
  })
}

export async function fetchTimeOnTask(): Promise<TimeOnTaskRow[]> {
  const data = await apiRequest('/api/researcher/time-on-task')
  if (!isRecord(data) || !Array.isArray(data.participants)) {
    throw new ApiError(500, 'The time-on-task list could not be read.')
  }
  return data.participants.map((value) => {
    if (!isRecord(value) || typeof value.participantId !== 'string' || !isGroup(value.group) || typeof value.totalMs !== 'number' || !isRecord(value.modules)) {
      throw new ApiError(500, 'The time-on-task list could not be read.')
    }
    const modules = {} as Record<ActivityModule, number>
    for (const moduleName of ACTIVITY_MODULES) {
      const ms = value.modules[moduleName]
      if (typeof ms !== 'number') throw new ApiError(500, 'The time-on-task list could not be read.')
      modules[moduleName] = ms
    }
    return { participantId: value.participantId, group: value.group, totalMs: value.totalMs, modules }
  })
}

export async function fetchAssignmentPolicy(): Promise<AssignmentPolicy> {
  const data = await apiRequest('/api/researcher/assignment')
  if (!isRecord(data) || (data.mode !== 'random' && data.mode !== 'manual') || typeof data.updatedAt !== 'number') {
    throw new ApiError(500, 'The assignment setting could not be read.')
  }
  if (data.group !== null && !isGroup(data.group)) {
    throw new ApiError(500, 'The assignment setting could not be read.')
  }
  return { mode: data.mode, group: data.group, updatedAt: data.updatedAt }
}

export async function saveAssignmentPolicy(mode: 'random' | 'manual', group: StudyGroup | null): Promise<void> {
  await apiRequest('/api/researcher/assignment', {
    method: 'PUT',
    body: JSON.stringify(mode === 'manual' ? { mode, group } : { mode }),
  })
}

export interface ScoreStats {
  n: number
  mean: number | null
  sd: number | null
}

export interface GroupSummary {
  group: StudyGroup
  size: number
  pre: ScoreStats
  post: ScoreStats
  gain: ScoreStats
}

function parseStats(value: unknown): ScoreStats {
  if (!isRecord(value) || typeof value.n !== 'number' || (value.mean !== null && typeof value.mean !== 'number') || (value.sd !== null && typeof value.sd !== 'number')) {
    throw new ApiError(500, 'The study summary could not be read.')
  }
  return { n: value.n, mean: value.mean, sd: value.sd }
}

export async function fetchStudySummary(): Promise<GroupSummary[]> {
  const data = await apiRequest('/api/researcher/summary')
  if (!isRecord(data) || !Array.isArray(data.groups)) throw new ApiError(500, 'The study summary could not be read.')
  return data.groups.map((value) => {
    if (!isRecord(value) || !isGroup(value.group) || typeof value.size !== 'number') {
      throw new ApiError(500, 'The study summary could not be read.')
    }
    return { group: value.group, size: value.size, pre: parseStats(value.pre), post: parseStats(value.post), gain: parseStats(value.gain) }
  })
}

export async function downloadResearchCsv(file: ResearchExport): Promise<void> {
  const response = await fetch(`/api/researcher/export/${file}`, { credentials: 'include' })
  if (!response.ok) throw new ApiError(response.status, 'The file could not be downloaded.')
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `pixel-hills-${file}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

const EXPORT_LABELS: Record<ResearchExport, string> = {
  participants: 'Participants',
  tests: 'Test scores',
  responses: 'Question responses',
  events: 'Event summaries',
  surveys: 'Survey results',
}

export const RESEARCH_EXPORT_LABELS: { file: ResearchExport; label: string }[] = RESEARCH_EXPORTS.map((file) => ({
  file,
  label: EXPORT_LABELS[file],
}))

export async function reassignParticipant(participantId: string, group: StudyGroup): Promise<void> {
  await apiRequest(`/api/researcher/participants/${encodeURIComponent(participantId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ group }),
  })
}
