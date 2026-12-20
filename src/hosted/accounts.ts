import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { isRole, isSubject, type Course, type Enrollment, type Role, type User } from '../../shared/domain'
import { hashPassword, verifyPassword } from '../../server/src/passwords'
import { sql } from './db'
import { AccountError } from './http'

const BCRYPT_ROUNDS = 10
const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000
const HOUR_MS = 60 * 60 * 1000
const SIGNUPS_PER_HOUR = 40
const SIGNUPS_PER_VISITOR_HOUR = 3
const ATTEMPTS_PER_WINDOW = 8
const FAILED_LOGINS_PER_ACCOUNT = 8
const COURSES_PER_TEACHER = 20
const COURSES_PER_WINDOW = 8
const SIGNUP_FAILED = 'Could not create that account. Check the details and try again.'

let dummyHash: Promise<string> | null = null

function placeholderHash(): Promise<string> {
  dummyHash ??= hashPassword('not-a-user-password', BCRYPT_ROUNDS)
  return dummyHash
}

function accountBucket(email: string): string {
  const normalized = email.trim().toLowerCase()
  return `login-account:${createHash('sha256').update(normalized).digest('hex')}`
}

function teacherCodeMatches(given: string, expected: string): boolean {
  const left = Buffer.from(given)
  const right = Buffer.from(expected)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

function readTeacherSignupCode(): string {
  return process.env.TEACHER_SIGNUP_CODE?.trim() ?? ''
}

function text(row: Record<string, unknown>, key: string): string {
  const value = row[key]
  if (typeof value !== 'string') throw new AccountError(500, 'The account service could not finish that request.')
  return value
}

function userFrom(row: Record<string, unknown>): User {
  if (!isRole(row.role)) throw new AccountError(500, 'The account service could not finish that request.')
  return { id: text(row, 'id'), name: text(row, 'name'), email: text(row, 'email'), role: row.role }
}

function lessonsFrom(raw: unknown): string[] {
  const source = typeof raw === 'string' ? raw : JSON.stringify(raw ?? [])
  let parsed: unknown
  try {
    parsed = JSON.parse(source) as unknown
  } catch {
    throw new AccountError(500, 'The account service could not finish that request.')
  }
  if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== 'string')) {
    throw new AccountError(500, 'The account service could not finish that request.')
  }
  return parsed
}

function asNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'bigint') return Number(value)
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value)
  throw new AccountError(500, 'The account service could not finish that request.')
}

function isUnique(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && (err as { code: unknown }).code === '23505'
}

function tokenHash(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

function validToken(token: string | null): token is string {
  return typeof token === 'string' && /^[A-Za-z0-9_-]{20,200}$/.test(token)
}

async function attemptCount(bucket: string, windowMs = ATTEMPT_WINDOW_MS): Promise<number> {
  const now = Date.now()
  await sql('delete from auth_attempts where attempted_at < $1', [now - HOUR_MS])
  const rows = await sql<{ count: unknown }>(
    'select count(*)::int as count from auth_attempts where bucket = $1 and attempted_at >= $2',
    [bucket, now - windowMs],
  )
  return asNumber(rows[0]?.count ?? 0)
}

async function recordAttempt(bucket: string): Promise<void> {
  await sql('insert into auth_attempts (bucket, attempted_at) values ($1, $2)', [bucket, Date.now()])
}

async function clearAttempts(bucket: string): Promise<void> {
  await sql('delete from auth_attempts where bucket = $1', [bucket])
}

async function consumeAttempt(bucket: string, limit: number): Promise<void> {
  if ((await attemptCount(bucket)) >= limit) {
    throw new AccountError(429, 'Too many attempts. Wait a few minutes and try again.')
  }
  await recordAttempt(bucket)
}

async function assertSignupRoom(): Promise<void> {
  const rows = await sql<{ count: unknown }>('select count(*)::int as count from users where created_at >= $1', [
    Date.now() - HOUR_MS,
  ])
  if (asNumber(rows[0]?.count ?? 0) >= SIGNUPS_PER_HOUR) {
    throw new AccountError(429, 'Too many new accounts. Try again later.')
  }
}

async function assertVisitorSignupRoom(address: string): Promise<void> {
  if ((await attemptCount(`signup:${address}`, HOUR_MS)) >= SIGNUPS_PER_VISITOR_HOUR) {
    throw new AccountError(429, 'Too many new accounts. Try again later.')
  }
}

async function startSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString('base64url')
  const now = Date.now()
  await sql('delete from sessions where expires_at < $1', [now])
  await sql('insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)', [
    tokenHash(token),
    userId,
    now + WEEK_MS,
  ])
  return token
}

export async function registerAccount(input: {
  name: string
  email: string
  password: string
  role: Exclude<Role, 'researcher'>
  teacherCode?: string
  address: string | null
}): Promise<{ user: User; token: string }> {
  // Count a known visitor. A missing host address is counted by the caller under that visitor's own key.
  if (input.address) await consumeAttempt(`register:${input.address}`, ATTEMPTS_PER_WINDOW)
  if (input.role === 'teacher') {
    const expected = readTeacherSignupCode()
    if (expected.length < 6) throw new AccountError(403, 'Teacher signup is closed.')
    if (!teacherCodeMatches(input.teacherCode?.trim() ?? '', expected)) {
      throw new AccountError(403, 'That teacher code is not right.')
    }
  }
  await assertSignupRoom()
  // One visitor cannot fill the site-wide signup allowance.
  if (input.address) await assertVisitorSignupRoom(input.address)
  const passwordHash = await hashPassword(input.password, BCRYPT_ROUNDS)
  const id = randomUUID()
  try {
    await sql(
      'insert into users (id, name, email, password_hash, role, created_at) values ($1, $2, $3, $4, $5, $6)',
      [id, input.name, input.email, passwordHash, input.role, Date.now()],
    )
  } catch (err) {
    if (isUnique(err)) throw new AccountError(400, SIGNUP_FAILED)
    throw err
  }
  if (input.address) await recordAttempt(`signup:${input.address}`)
  const token = await startSession(id)
  return { user: { id, name: input.name, email: input.email, role: input.role }, token }
}

export async function loginAccount(input: {
  email: string
  password: string
  address: string | null
}): Promise<{ user: User; token: string }> {
  if (input.address) await consumeAttempt(`login:${input.address}`, ATTEMPTS_PER_WINDOW)
  const account = accountBucket(input.email)
  const failures = await attemptCount(account)
  const rows = await sql<Record<string, unknown>>(
    'select id, name, email, role, password_hash from users where lower(email) = lower($1)',
    [input.email],
  )
  const row = rows[0]
  const stored = row && typeof row.password_hash === 'string' ? row.password_hash : await placeholderHash()
  const matches = await verifyPassword(input.password, stored)
  // A correct password still signs the owner in. Wrong guesses stop after the limit.
  if (!row || !matches) {
    if (failures >= FAILED_LOGINS_PER_ACCOUNT) {
      throw new AccountError(429, 'Too many attempts. Wait a few minutes and try again.')
    }
    await recordAttempt(account)
    throw new AccountError(401, 'Incorrect email or password.')
  }
  await clearAttempts(account)
  const user = userFrom(row)
  const token = await startSession(user.id)
  return { user, token }
}

export async function userForToken(token: string | null): Promise<User | null> {
  if (!validToken(token)) return null
  const rows = await sql<Record<string, unknown>>(
    `select u.id, u.name, u.email, u.role
     from sessions s
     join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at >= $2`,
    [tokenHash(token), Date.now()],
  )
  const row = rows[0]
  return row ? userFrom(row) : null
}

export async function logoutAccount(token: string | null): Promise<void> {
  if (!validToken(token)) return
  await sql('delete from sessions where token_hash = $1', [tokenHash(token)])
}

const COURSE_SELECT = `
  select
    c.id, c.title, c.description, c.subject, c.teacher_id, c.lessons_json, c.created_at,
    u.name as teacher_name,
    (select count(*)::int from enrollments e where e.course_id = c.id) as enrollment_count
  from courses c
  join users u on u.id = c.teacher_id
`

function courseFrom(row: Record<string, unknown>): Course {
  if (!isSubject(row.subject)) throw new AccountError(500, 'The account service could not finish that request.')
  return {
    id: text(row, 'id'),
    title: text(row, 'title'),
    description: text(row, 'description'),
    subject: row.subject,
    teacherId: text(row, 'teacher_id'),
    teacherName: text(row, 'teacher_name'),
    lessons: lessonsFrom(row.lessons_json),
    createdAt: asNumber(row.created_at),
    enrollmentCount: asNumber(row.enrollment_count),
  }
}

export async function listCourses(): Promise<Course[]> {
  const rows = await sql<Record<string, unknown>>(`${COURSE_SELECT} order by c.created_at desc`)
  return rows.map(courseFrom)
}

export async function createCourse(
  user: User,
  input: { title: string; description: string; subject: Course['subject']; lessons: string[] },
): Promise<Course> {
  if (user.role !== 'teacher' && user.role !== 'researcher') {
    throw new AccountError(403, 'You do not have access to that.')
  }
  await consumeAttempt(`course:${user.id}`, COURSES_PER_WINDOW)
  const owned = await sql<{ count: unknown }>('select count(*)::int as count from courses where teacher_id = $1', [user.id])
  if (asNumber(owned[0]?.count ?? 0) >= COURSES_PER_TEACHER) {
    throw new AccountError(429, 'This account already has the most courses it can publish.')
  }
  const id = randomUUID()
  await sql(
    `insert into courses (id, title, description, subject, teacher_id, lessons_json, created_at)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [id, input.title, input.description, input.subject, user.id, JSON.stringify(input.lessons), Date.now()],
  )
  const rows = await sql<Record<string, unknown>>(`${COURSE_SELECT} where c.id = $1`, [id])
  const row = rows[0]
  if (!row) throw new AccountError(500, 'The account service could not finish that request.')
  return courseFrom(row)
}

export async function deleteCourse(user: User, courseId: string): Promise<void> {
  if (user.role !== 'teacher' && user.role !== 'researcher') {
    throw new AccountError(403, 'You do not have access to that.')
  }
  const rows = await sql<{ teacher_id: string }>('select teacher_id from courses where id = $1', [courseId])
  const row = rows[0]
  if (!row) throw new AccountError(404, 'That course was not found.')
  if (user.role === 'teacher' && row.teacher_id !== user.id) {
    throw new AccountError(403, 'You can only delete your own courses.')
  }
  await sql('delete from courses where id = $1', [courseId])
}

export async function listEnrollments(userId: string): Promise<Enrollment[]> {
  const rows = await sql<Record<string, unknown>>(
    'select user_id, course_id, enrolled_at from enrollments where user_id = $1',
    [userId],
  )
  return rows.map((row) => ({
    userId: text(row, 'user_id'),
    courseId: text(row, 'course_id'),
    enrolledAt: asNumber(row.enrolled_at),
  }))
}

export async function enrollInCourse(user: User, courseId: string): Promise<void> {
  if (user.role !== 'student') throw new AccountError(403, 'You do not have access to that.')
  const found = await sql('select id from courses where id = $1', [courseId])
  if (found.length === 0) throw new AccountError(404, 'That course was not found.')
  await sql(
    'insert into enrollments (user_id, course_id, enrolled_at) values ($1, $2, $3) on conflict do nothing',
    [user.id, courseId, Date.now()],
  )
}

export async function leaveCourse(user: User, courseId: string): Promise<void> {
  if (user.role !== 'student') throw new AccountError(403, 'You do not have access to that.')
  await sql('delete from enrollments where user_id = $1 and course_id = $2', [user.id, courseId])
}
