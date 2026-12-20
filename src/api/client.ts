import type { Course, Enrollment, Role, User } from '../../shared/domain'
import { isRole, isSubject } from '../../shared/domain'

export class ApiError extends Error {
  readonly status: number
  readonly code: string | null

  constructor(status: number, message: string, code: string | null = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** JSON.parse is typed as any. The result is treated as unknown and checked. */
function parseJson(text: string): unknown {
  return JSON.parse(text) as unknown
}

function errorMessage(data: unknown): string {
  if (isRecord(data) && typeof data.error === 'string' && data.error.length > 0) return data.error
  return 'Request failed.'
}

function errorCode(data: unknown): string | null {
  if (isRecord(data) && typeof data.code === 'string' && data.code.length > 0) return data.code
  return null
}

export async function apiRequest(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(path, {
      ...init,
      credentials: 'include',
      headers: {
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Start it with npm run dev:server.')
  }

  const text = await response.text()
  let data: unknown = null
  if (text) {
    try {
      data = parseJson(text)
    } catch {
      throw new ApiError(response.status, 'The server sent a response that was not JSON.')
    }
  }
  if (!response.ok) throw new ApiError(response.status, errorMessage(data), errorCode(data))
  return data
}

function parseUser(value: unknown): User {
  if (!isRecord(value)) throw new ApiError(500, 'The server sent an unexpected user.')
  if (typeof value.id !== 'string' || typeof value.name !== 'string' || typeof value.email !== 'string') {
    throw new ApiError(500, 'The server sent an unexpected user.')
  }
  if (!isRole(value.role)) throw new ApiError(500, 'The server sent an unexpected user.')
  return { id: value.id, name: value.name, email: value.email, role: value.role }
}

export function parseUserPayload(data: unknown): User {
  if (!isRecord(data)) throw new ApiError(500, 'The server sent an unexpected user.')
  return parseUser(data.user)
}

function parseCourse(value: unknown): Course {
  if (!isRecord(value) || !isSubject(value.subject)) {
    throw new ApiError(500, 'The server sent an unexpected course.')
  }
  if (
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.description !== 'string' ||
    typeof value.teacherId !== 'string' ||
    typeof value.teacherName !== 'string' ||
    typeof value.createdAt !== 'number' ||
    typeof value.enrollmentCount !== 'number' ||
    !Array.isArray(value.lessons) ||
    value.lessons.some((lesson) => typeof lesson !== 'string')
  ) {
    throw new ApiError(500, 'The server sent an unexpected course.')
  }
  return {
    id: value.id,
    title: value.title,
    description: value.description,
    subject: value.subject,
    teacherId: value.teacherId,
    teacherName: value.teacherName,
    lessons: value.lessons,
    createdAt: value.createdAt,
    enrollmentCount: value.enrollmentCount,
  }
}

function parseEnrollment(value: unknown): Enrollment {
  if (
    !isRecord(value) ||
    typeof value.userId !== 'string' ||
    typeof value.courseId !== 'string' ||
    typeof value.enrolledAt !== 'number'
  ) {
    throw new ApiError(500, 'The server sent an unexpected enrollment.')
  }
  return { userId: value.userId, courseId: value.courseId, enrolledAt: value.enrolledAt }
}

export async function fetchSessionUser(): Promise<User | null> {
  try {
    return parseUserPayload(await apiRequest('/api/auth/me'))
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null
    throw err
  }
}

export async function loginRequest(email: string, password: string): Promise<User> {
  return parseUserPayload(
    await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  )
}

export async function registerRequest(
  name: string,
  email: string,
  password: string,
  role: Exclude<Role, 'researcher'>,
  teacherCode = '',
): Promise<User> {
  return parseUserPayload(
    await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role, teacherCode }),
    }),
  )
}

export async function logoutRequest(): Promise<void> {
  await apiRequest('/api/auth/logout', { method: 'POST' })
}

export async function fetchCatalog(): Promise<{ courses: Course[]; enrollments: Enrollment[] }> {
  const [courseData, enrollmentData] = await Promise.all([
    apiRequest('/api/courses'),
    apiRequest('/api/enrollments'),
  ])
  if (!isRecord(courseData) || !Array.isArray(courseData.courses)) {
    throw new ApiError(500, 'The server sent an unexpected course list.')
  }
  if (!isRecord(enrollmentData) || !Array.isArray(enrollmentData.enrollments)) {
    throw new ApiError(500, 'The server sent an unexpected enrollment list.')
  }
  return {
    courses: courseData.courses.map(parseCourse),
    enrollments: enrollmentData.enrollments.map(parseEnrollment),
  }
}

export async function createCourseRequest(input: {
  title: string
  description: string
  subject: Course['subject']
  lessons: string[]
}): Promise<void> {
  await apiRequest('/api/courses', { method: 'POST', body: JSON.stringify(input) })
}

export async function deleteCourseRequest(courseId: string): Promise<void> {
  await apiRequest(`/api/courses/${encodeURIComponent(courseId)}`, { method: 'DELETE' })
}

export async function enrollRequest(courseId: string): Promise<void> {
  await apiRequest('/api/enrollments', {
    method: 'POST',
    body: JSON.stringify({ courseId }),
  })
}

export async function unenrollRequest(courseId: string): Promise<void> {
  await apiRequest(`/api/enrollments/${encodeURIComponent(courseId)}`, { method: 'DELETE' })
}
