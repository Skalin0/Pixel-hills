import { randomUUID } from 'node:crypto'
import type { Course, Enrollment, Role, User } from '../../shared/domain.ts'
import type { Sqlite } from './db.ts'
import { asRecord, rowToCourse, rowToEnrollment, rowToPasswordHash, rowToUser } from './rows.ts'

const USER_COLUMNS = 'id, name, email, role'

export function findUserById(db: Sqlite, id: string): User | null {
  const row = db.prepare(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`).get(id)
  return row === undefined ? null : rowToUser(row)
}

export function findUserWithPassword(db: Sqlite, email: string): { user: User; passwordHash: string } | null {
  const row = db
    .prepare(`SELECT ${USER_COLUMNS}, password_hash FROM users WHERE email = ?`)
    .get(email)
  return row === undefined ? null : rowToPasswordHash(row)
}

export function insertUser(
  db: Sqlite,
  input: { name: string; email: string; passwordHash: string; role: Role },
): User | 'exists' {
  const id = randomUUID()
  try {
    db.prepare(
      'INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run(id, input.name, input.email, input.passwordHash, input.role, Date.now())
  } catch (err) {
    if (isUniqueConstraint(err)) return 'exists'
    throw err
  }
  const created = findUserById(db, id)
  if (!created) throw new Error('User insert did not persist.')
  return created
}

const COURSE_SELECT = `
  SELECT
    c.id, c.title, c.description, c.subject, c.teacher_id, c.lessons_json, c.created_at,
    u.name AS teacher_name,
    (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrollment_count
  FROM courses c
  JOIN users u ON u.id = c.teacher_id
`

export function listCourses(db: Sqlite): Course[] {
  return db.prepare(`${COURSE_SELECT} ORDER BY c.created_at DESC`).all().map(rowToCourse)
}

export function findCourse(db: Sqlite, id: string): Course | null {
  const row = db.prepare(`${COURSE_SELECT} WHERE c.id = ?`).get(id)
  return row === undefined ? null : rowToCourse(row)
}

export function countCourses(db: Sqlite): number {
  const row = db.prepare('SELECT COUNT(*) AS count FROM courses').get()
  if (row === undefined) return 0
  const count = asRecord(row).count
  return typeof count === 'number' ? count : 0
}

export function insertCourse(
  db: Sqlite,
  input: { title: string; description: string; subject: Course['subject']; lessons: string[]; teacherId: string },
): Course {
  const id = randomUUID()
  db.prepare(
    `INSERT INTO courses (id, title, description, subject, teacher_id, lessons_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, input.title, input.description, input.subject, input.teacherId, JSON.stringify(input.lessons), Date.now())
  const created = findCourse(db, id)
  if (!created) throw new Error('Course insert did not persist.')
  return created
}

export function deleteCourse(db: Sqlite, id: string): void {
  db.prepare('DELETE FROM courses WHERE id = ?').run(id)
}

export function listEnrollmentsForUser(db: Sqlite, userId: string): Enrollment[] {
  return db
    .prepare('SELECT user_id, course_id, enrolled_at FROM enrollments WHERE user_id = ?')
    .all(userId)
    .map(rowToEnrollment)
}

export function enroll(db: Sqlite, userId: string, courseId: string): void {
  db.prepare(
    'INSERT INTO enrollments (user_id, course_id, enrolled_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING',
  ).run(userId, courseId, Date.now())
}

export function unenroll(db: Sqlite, userId: string, courseId: string): void {
  db.prepare('DELETE FROM enrollments WHERE user_id = ? AND course_id = ?').run(userId, courseId)
}

function isUniqueConstraint(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && err.code === 'SQLITE_CONSTRAINT_UNIQUE'
}
