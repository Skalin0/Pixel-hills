import { beforeEach, describe, expect, it } from 'vitest'
import { sql, clearHostedData } from './db'
import {
  handleCourseItem,
  handleCourses,
  handleEnrollmentItem,
  handleEnrollments,
  handleLogin,
  handleLogout,
  handleMe,
  handleRegister,
  handleStudyMe,
  handleStudyModule,
} from './routes'

const TEACHER_CODE = 'classroom-teacher'

beforeEach(async () => {
  process.env.TEACHER_SIGNUP_CODE = TEACHER_CODE
  await clearHostedData()
})

function request(path: string, init?: RequestInit & { ip?: string }): Request {
  const headers = new Headers(init?.headers)
  if (init?.body && !headers.has('content-type')) headers.set('content-type', 'application/json')
  const next = new Request(`https://lab.test${path}`, {
    method: init?.method,
    headers,
    body: init?.body,
  })
  if (init?.ip) Object.assign(next, { ip: init.ip })
  return next
}

async function bodyOf(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text()
  expect(text.startsWith('{') || text.startsWith('['), text).toBe(true)
  expect(response.headers.get('content-type')).toContain('application/json')
  return JSON.parse(text) as Record<string, unknown>
}

function cookieOf(response: Response): string {
  const set = response.headers.getSetCookie().find((value) => value.startsWith('ph_session='))
  expect(set).toBeTruthy()
  const pair = set?.split(';')[0]
  expect(pair?.startsWith('ph_session=')).toBe(true)
  expect(set).toContain('HttpOnly')
  expect(set).toContain('SameSite=Lax')
  expect(set).toContain('Secure')
  return pair ?? ''
}

const student = {
  name: 'Amina Keza',
  email: 'amina@school.test',
  password: 'classroom-pass',
  role: 'student',
}

describe('hosted accounts', () => {
  it('creates an account with JSON and a session cookie', async () => {
    const response = await handleRegister(request('/api/auth/register', { method: 'POST', body: JSON.stringify(student) }))
    expect(response.status).toBe(201)
    const data = await bodyOf(response)
    const user = data.user as Record<string, unknown>
    expect(user).toMatchObject({ name: 'Amina Keza', email: 'amina@school.test', role: 'student' })
    expect(user).not.toHaveProperty('password_hash')
    expect(user).not.toHaveProperty('password')

    const me = await handleMe(request('/api/auth/me', { headers: { cookie: cookieOf(response) } }))
    expect(me.status).toBe(200)
    expect((await bodyOf(me)).user).toMatchObject({ email: 'amina@school.test', role: 'student' })
  })

  it('rejects a short password, a duplicate email, and a researcher signup as JSON', async () => {
    const short = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...student, password: 'short' }),
      }),
    )
    expect(short.status).toBe(400)
    expect((await bodyOf(short)).error).toBe('Password must be at least 8 characters.')

    const created = await handleRegister(request('/api/auth/register', { method: 'POST', body: JSON.stringify(student) }))
    expect(created.status).toBe(201)

    const duplicate = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...student, email: 'Amina@school.test', name: 'Other' }),
      }),
    )
    expect(duplicate.status).toBe(400)
    expect((await bodyOf(duplicate)).error).toBe('Could not create that account. Check the details and try again.')

    const researcher = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...student, email: 'lab@school.test', role: 'researcher' }),
      }),
    )
    expect(researcher.status).toBe(400)
    expect((await bodyOf(researcher)).error).toBe('Choose student or teacher.')
  })

  it('uses the same login error for an unknown email and a wrong password', async () => {
    await handleRegister(request('/api/auth/register', { method: 'POST', body: JSON.stringify(student) }))
    const unknown = await handleLogin(
      request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'missing@school.test', password: student.password }),
      }),
    )
    const wrong = await handleLogin(
      request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: student.email, password: 'not-the-password' }),
      }),
    )
    expect(unknown.status).toBe(401)
    expect(wrong.status).toBe(401)
    expect((await bodyOf(unknown)).error).toBe('Incorrect email or password.')
    expect((await bodyOf(wrong)).error).toBe('Incorrect email or password.')
  })

  it('logs in and logs out', async () => {
    await handleRegister(request('/api/auth/register', { method: 'POST', body: JSON.stringify(student) }))
    const login = await handleLogin(
      request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'AMINA@school.test', password: student.password }),
      }),
    )
    expect(login.status).toBe(200)
    const cookie = cookieOf(login)
    const goodbye = await handleLogout(request('/api/auth/logout', { method: 'POST', headers: { cookie } }))
    expect(goodbye.status).toBe(200)
    expect((await bodyOf(goodbye)).ok).toBe(true)
    const me = await handleMe(request('/api/auth/me', { headers: { cookie } }))
    expect(me.status).toBe(401)
    expect((await bodyOf(me)).error).toBe('You need to log in.')
  })

  it('lets a teacher publish a course and a student join it', async () => {
    const teacher = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Jean Habimana',
          email: 'jean@school.test',
          password: 'classroom-pass',
          role: 'teacher',
          teacherCode: TEACHER_CODE,
        }),
      }),
    )
    const teacherCookie = cookieOf(teacher)
    const created = await handleCourses(
      request('/api/courses', {
        method: 'POST',
        headers: { cookie: teacherCookie },
        body: JSON.stringify({
          title: 'Foundations of Chemistry',
          description: 'Read the periodic table and try a reaction.',
          subject: 'Chemistry',
          lessons: ['The periodic table'],
        }),
      }),
    )
    expect(created.status).toBe(201)
    const course = (await bodyOf(created)).course as { id: string }
    expect(course.id).toBeTruthy()

    const pupil = await handleRegister(request('/api/auth/register', { method: 'POST', body: JSON.stringify(student) }))
    const studentCookie = cookieOf(pupil)
    const denied = await handleCourses(
      request('/api/courses', {
        method: 'POST',
        headers: { cookie: studentCookie },
        body: JSON.stringify({
          title: 'Nope',
          description: 'Students do not publish courses.',
          subject: 'Biology',
          lessons: [],
        }),
      }),
    )
    expect(denied.status).toBe(403)

    const joined = await handleEnrollments(
      request('/api/enrollments', {
        method: 'POST',
        headers: { cookie: studentCookie },
        body: JSON.stringify({ courseId: course.id }),
      }),
    )
    expect(joined.status).toBe(201)

    const catalog = await handleCourses(request('/api/courses', { headers: { cookie: studentCookie } }))
    const courses = (await bodyOf(catalog)).courses as Array<{ id: string; enrollmentCount: number; teacherName: string }>
    expect(courses).toEqual([
      expect.objectContaining({
        id: course.id,
        enrollmentCount: 1,
        teacherName: 'Jean Habimana',
        subject: 'Chemistry',
      }),
    ])
    const mine = await handleEnrollments(request('/api/enrollments', { headers: { cookie: studentCookie } }))
    expect((await bodyOf(mine)).enrollments).toEqual([
      expect.objectContaining({ courseId: course.id, userId: expect.any(String) }),
    ])

    const left = await handleEnrollmentItem(
      request(`/api/enrollments/${course.id}`, { method: 'DELETE', headers: { cookie: studentCookie } }),
    )
    expect(left.status).toBe(200)

    const removed = await handleCourseItem(
      request(`/api/courses/${course.id}`, { method: 'DELETE', headers: { cookie: teacherCookie } }),
    )
    expect(removed.status).toBe(200)
    const after = await handleCourses(request('/api/courses', { headers: { cookie: teacherCookie } }))
    expect((await bodyOf(after)).courses).toEqual([])
  })

  it('does not let one teacher delete another teacher’s course', async () => {
    const first = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Jean',
          email: 'jean@school.test',
          password: 'classroom-pass',
          role: 'teacher',
          teacherCode: TEACHER_CODE,
        }),
      }),
    )
    const created = await handleCourses(
      request('/api/courses', {
        method: 'POST',
        headers: { cookie: cookieOf(first) },
        body: JSON.stringify({
          title: 'Cells',
          description: 'Look at a cell.',
          subject: 'Biology',
          lessons: ['The membrane'],
        }),
      }),
    )
    const courseId = ((await bodyOf(created)).course as { id: string }).id
    const second = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Ada',
          email: 'ada@school.test',
          password: 'classroom-pass',
          role: 'teacher',
          teacherCode: TEACHER_CODE,
        }),
      }),
    )
    const forbidden = await handleCourseItem(
      request(`/api/courses/${courseId}`, { method: 'DELETE', headers: { cookie: cookieOf(second) } }),
    )
    expect(forbidden.status).toBe(403)
    expect((await bodyOf(forbidden)).error).toBe('You can only delete your own courses.')
  })

  it('lets a new student skip the research study and open a lab', async () => {
    const created = await handleRegister(request('/api/auth/register', { method: 'POST', body: JSON.stringify(student) }))
    const cookie = cookieOf(created)
    const profile = await handleStudyMe(request('/api/study/me', { headers: { cookie } }))
    expect(profile.status).toBe(200)
    expect(await bodyOf(profile)).toEqual({ consentRequired: false, participant: null })

    const lab = await handleStudyModule(request('/api/study/modules/biology', { headers: { cookie } }))
    expect(lab.status).toBe(200)
    const visitor = await handleStudyModule(request('/api/study/modules/physics'))
    expect(visitor.status).toBe(401)
    const missing = await handleStudyModule(request('/api/study/modules/sports', { headers: { cookie } }))
    expect(missing.status).toBe(404)
  })

  it('refuses a teacher signup without the teacher code', async () => {
    const closed = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Jean',
          email: 'jean@school.test',
          password: 'classroom-pass',
          role: 'teacher',
        }),
      }),
    )
    expect(closed.status).toBe(403)
    expect((await bodyOf(closed)).error).toBe('That teacher code is not right.')
  })

  it('locks one account after repeated failures from different addresses', async () => {
    await handleRegister(request('/api/auth/register', { method: 'POST', body: JSON.stringify(student) }))
    for (let i = 0; i < 8; i += 1) {
      const failed = await handleLogin(
        request('/api/auth/login', {
          method: 'POST',
          ip: `203.0.113.${i + 1}`,
          body: JSON.stringify({ email: student.email, password: 'not-the-password' }),
        }),
      )
      expect(failed.status).toBe(401)
    }
    const stillWrong = await handleLogin(
      request('/api/auth/login', {
        method: 'POST',
        ip: '203.0.113.40',
        body: JSON.stringify({ email: student.email, password: 'not-the-password' }),
      }),
    )
    expect(stillWrong.status).toBe(429)
    const owner = await handleLogin(
      request('/api/auth/login', {
        method: 'POST',
        ip: '203.0.113.41',
        body: JSON.stringify({ email: student.email, password: student.password }),
      }),
    )
    expect(owner.status).toBe(200)
  })

  it('does not put visitors with no host address on one shared signup count', async () => {
    const first = await handleRegister(
      request('/api/auth/register', { method: 'POST', body: JSON.stringify({ ...student, email: 'one@school.test' }) }),
    )
    expect(first.status).toBe(201)
    const cookie = first.headers.getSetCookie().find((value) => value.startsWith('ph_visitor='))
    expect(cookie).toBeTruthy()
    const second = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ ...student, email: 'two@school.test' }),
      }),
    )
    expect(second.status).toBe(201)
    expect(second.headers.getSetCookie().some((value) => value.startsWith('ph_visitor='))).toBe(true)
  })

  it('stops one visitor from filling the hourly signup allowance', async () => {
    const address = '203.0.113.19'
    for (let i = 0; i < 3; i += 1) {
      const created = await handleRegister(
        request('/api/auth/register', {
          method: 'POST',
          ip: address,
          body: JSON.stringify({ ...student, email: `seat-${i}@school.test` }),
        }),
      )
      expect(created.status).toBe(201)
    }
    const blocked = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        ip: address,
        body: JSON.stringify({ ...student, email: 'seat-3@school.test' }),
      }),
    )
    expect(blocked.status).toBe(429)
    expect((await bodyOf(blocked)).error).toBe('Too many new accounts. Try again later.')

    const other = await handleRegister(
      request('/api/auth/register', {
        method: 'POST',
        ip: '203.0.113.20',
        body: JSON.stringify({ ...student, email: 'other-seat@school.test' }),
      }),
    )
    expect(other.status).toBe(201)
  })

  it('slows repeated signups from one address', async () => {
    const address = '203.0.113.8'
    const now = Date.now()
    for (let i = 0; i < 8; i += 1) {
      await sql('insert into auth_attempts (bucket, attempted_at) values ($1, $2)', [`register:${address}`, now])
    }
    const limited = await handleRegister(
      request('/api/auth/register', { method: 'POST', body: JSON.stringify(student), ip: address }),
    )
    expect(limited.status).toBe(429)
    expect((await bodyOf(limited)).error).toBe('Too many attempts. Wait a few minutes and try again.')
  })

  it('answers a logged-out course list with JSON, not a page', async () => {
    const response = await handleCourses(request('/api/courses'))
    expect(response.status).toBe(401)
    expect((await bodyOf(response)).error).toBe('You need to log in.')
  })
})
