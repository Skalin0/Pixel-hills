import type { Course, Enrollment, User } from '../../shared/domain.ts'
import { isRole, isSubject } from '../../shared/domain.ts'

export function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Expected a database row.')
  }
  // Checked above: this is a plain object from the database driver.
  return value as Record<string, unknown>
}

function text(row: Record<string, unknown>, key: string): string {
  const value = row[key]
  if (typeof value !== 'string') throw new Error(`Expected text in column ${key}.`)
  return value
}

function integer(row: Record<string, unknown>, key: string): number {
  const value = row[key]
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Expected a number in column ${key}.`)
  }
  return value
}

export function rowToUser(value: unknown): User {
  const row = asRecord(value)
  const role = row.role
  if (!isRole(role)) throw new Error('Stored role is not valid.')
  return {
    id: text(row, 'id'),
    name: text(row, 'name'),
    email: text(row, 'email'),
    role,
  }
}

export function rowToPasswordHash(value: unknown): { user: User; passwordHash: string } {
  return { user: rowToUser(value), passwordHash: text(asRecord(value), 'password_hash') }
}

function lessonsFromJson(raw: string): string[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw) as unknown
  } catch {
    throw new Error('Stored lessons are not valid JSON.')
  }
  if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== 'string')) {
    throw new Error('Stored lessons are not a list of text.')
  }
  return parsed
}

export function rowToCourse(value: unknown): Course {
  const row = asRecord(value)
  const subject = row.subject
  if (!isSubject(subject)) throw new Error('Stored subject is not valid.')
  return {
    id: text(row, 'id'),
    title: text(row, 'title'),
    description: text(row, 'description'),
    subject,
    teacherId: text(row, 'teacher_id'),
    teacherName: text(row, 'teacher_name'),
    lessons: lessonsFromJson(text(row, 'lessons_json')),
    createdAt: integer(row, 'created_at'),
    enrollmentCount: integer(row, 'enrollment_count'),
  }
}

export function rowToEnrollment(value: unknown): Enrollment {
  const row = asRecord(value)
  return {
    userId: text(row, 'user_id'),
    courseId: text(row, 'course_id'),
    enrolledAt: integer(row, 'enrolled_at'),
  }
}
