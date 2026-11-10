// Shared shapes for the browser and the server.
// The password hash never appears here. It stays in the database.

export type Role = 'student' | 'teacher' | 'researcher'

export type StudyGroup = 'lab' | 'control'

export type AssignmentMethod = 'random' | 'manual'

export type StudyStatus = 'in_progress' | 'completed'

export type StudyModule = 'reaction-lab' | 'biology' | 'physics'

// Pages whose active time is stored for the study.
// study-materials is the textbook page, so the control group has a time as well.
export const ACTIVITY_MODULES = ['reaction-lab', 'biology', 'physics', 'study-materials'] as const
export type ActivityModule = (typeof ACTIVITY_MODULES)[number]

export const EVENT_TYPES = [
  'module_opened',
  'module_closed',
  'module_time',
  'element_selected',
  'reaction_run',
  'projectile_run',
  'organ_clicked',
  'system_selected',
] as const
export type EventType = (typeof EVENT_TYPES)[number]

export const BODY_SYSTEMS = ['cardiovascular', 'respiratory', 'digestive', 'nervous', 'skeletal', 'reproductive'] as const
export type BodySystem = (typeof BODY_SYSTEMS)[number]

export function isActivityModule(value: unknown): value is ActivityModule {
  return ACTIVITY_MODULES.some((moduleName) => moduleName === value)
}

export const RESEARCH_EXPORTS = ['participants', 'tests', 'responses', 'events', 'surveys'] as const
export type ResearchExport = (typeof RESEARCH_EXPORTS)[number]

export function isResearchExport(value: string): value is ResearchExport {
  return RESEARCH_EXPORTS.some((item) => item === value)
}

export type QuestionTopic = 'chemical-reactions' | 'projectile-motion' | 'human-body-systems'

export type TestKind = 'pre' | 'post' | 'practice'

export const QUESTION_TOPICS: { id: QuestionTopic; label: string }[] = [
  { id: 'chemical-reactions', label: 'Chemical reactions' },
  { id: 'projectile-motion', label: 'Projectile motion' },
  { id: 'human-body-systems', label: 'Human body systems' },
]

export type Subject = 'Chemistry' | 'Biology' | 'Physics' | 'General'

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface Course {
  id: string
  title: string
  description: string
  subject: Subject
  teacherId: string
  teacherName: string
  lessons: string[]
  createdAt: number
  enrollmentCount: number
}

export interface Enrollment {
  userId: string
  courseId: string
  enrolledAt: number
}

export const SUBJECTS: Subject[] = ['Chemistry', 'Biology', 'Physics', 'General']

export function isRole(value: unknown): value is Role {
  return value === 'student' || value === 'teacher' || value === 'researcher'
}

export function isSubject(value: unknown): value is Subject {
  return value === 'Chemistry' || value === 'Biology' || value === 'Physics' || value === 'General'
}
