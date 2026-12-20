import type { Express } from 'express'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from './app.ts'
import { migrate, openDatabase, type Sqlite } from './db.ts'

const PASSWORD = 'horse-battery'

function makeTestApp(authRateLimit = 1000): { app: Express; db: Sqlite } {
  const db = openDatabase(':memory:')
  migrate(db)
  const app = createApp({
    db,
    jwtSecret: 'test-secret-at-least-16',
    bcryptRounds: 4,
    secureCookies: false,
    clientOrigins: ['http://localhost:5194'],
    teacherSignupCode: 'test-teacher-code',
    authRateLimit,
    trustProxy: false,
  })
  return { app, db }
}

describe('auth and role protection', () => {
  let app: Express
  let db: Sqlite

  beforeEach(() => {
    const ctx = makeTestApp()
    app = ctx.app
    db = ctx.db
  })

  afterEach(() => {
    db.close()
  })

  it('registers a student, sets an httpOnly cookie, and hides the password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Amina',
      email: 'amina@school.test',
      password: PASSWORD,
      role: 'student',
    })

    expect(res.status).toBe(201)
    expect(res.body.user).toMatchObject({ name: 'Amina', email: 'amina@school.test', role: 'student' })
    expect(res.body.user.password).toBeUndefined()
    expect(res.body.user.passwordHash).toBeUndefined()
    expect(res.body.user.password_hash).toBeUndefined()
    expect(JSON.stringify(res.body)).not.toContain(PASSWORD)

    const setCookie = res.headers['set-cookie']
    const cookieText = Array.isArray(setCookie) ? setCookie.join(';') : String(setCookie)
    expect(cookieText.toLowerCase()).toContain('httponly')

    const row = db.prepare('SELECT password_hash FROM users WHERE email = ?').get('amina@school.test')
    expect(row).toBeTruthy()
    const hash = (row as { password_hash: string }).password_hash
    expect(hash.startsWith('$2')).toBe(true)
    expect(hash).not.toBe(PASSWORD)
  })

  it('rejects a short password, a duplicate email, and a public researcher signup', async () => {
    const short = await request(app).post('/api/auth/register').send({
      name: 'Amina',
      email: 'amina@school.test',
      password: 'short',
      role: 'student',
    })
    expect(short.status).toBe(400)

    await request(app).post('/api/auth/register').send({
      name: 'Amina',
      email: 'amina@school.test',
      password: PASSWORD,
      role: 'student',
    })
    const duplicate = await request(app).post('/api/auth/register').send({
      name: 'Amina Two',
      email: 'Amina@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    expect(duplicate.status).toBe(400)
    expect(duplicate.body.error).toBe('Could not create that account. Check the details and try again.')

    const researcher = await request(app).post('/api/auth/register').send({
      name: 'Office',
      email: 'office@school.test',
      password: PASSWORD,
      role: 'researcher',
    })
    expect(researcher.status).toBe(400)
  })

  it('lets the owner sign in after repeated wrong passwords', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Amina',
      email: 'amina@school.test',
      password: PASSWORD,
      role: 'student',
    })
    for (let i = 0; i < 8; i += 1) {
      const failed = await request(app).post('/api/auth/login').send({
        email: 'amina@school.test',
        password: 'not-the-password',
      })
      expect(failed.status).toBe(401)
    }
    const stillWrong = await request(app).post('/api/auth/login').send({
      email: 'amina@school.test',
      password: 'not-the-password',
    })
    expect(stillWrong.status).toBe(429)
    const owner = await request(app).post('/api/auth/login').send({
      email: 'amina@school.test',
      password: PASSWORD,
    })
    expect(owner.status).toBe(200)
    expect(owner.body.user).toMatchObject({ email: 'amina@school.test' })
  })

  it('uses one message for an unknown email and a wrong password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Amina',
      email: 'amina@school.test',
      password: PASSWORD,
      role: 'student',
    })
    const unknown = await request(app).post('/api/auth/login').send({
      email: 'missing@school.test',
      password: PASSWORD,
    })
    const wrong = await request(app).post('/api/auth/login').send({
      email: 'amina@school.test',
      password: 'not-the-password',
    })
    expect(unknown.status).toBe(401)
    expect(wrong.status).toBe(401)
    expect(unknown.body.error).toBe(wrong.body.error)
  })

  it('logs in, returns the session, and logout ends it', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Ada',
      email: 'ada@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    const agent = request.agent(app)
    const login = await agent.post('/api/auth/login').send({
      email: 'ada@school.test',
      password: PASSWORD,
    })
    expect(login.status).toBe(200)
    const me = await agent.get('/api/auth/me')
    expect(me.status).toBe(200)
    expect(me.body.user.email).toBe('ada@school.test')
    await agent.post('/api/auth/logout')
    const after = await agent.get('/api/auth/me')
    expect(after.status).toBe(401)
  })

  it('blocks students from creating courses and teachers from deleting someone else\'s course', async () => {
    const student = request.agent(app)
    await student.post('/api/auth/register').send({
      name: 'Amina',
      email: 'amina@school.test',
      password: PASSWORD,
      role: 'student',
    })
    const denied = await student.post('/api/courses').send({
      title: 'Secret notes',
      description: 'Should not be saved.',
      subject: 'Chemistry',
      lessons: [],
    })
    expect(denied.status).toBe(403)

    const teacher = request.agent(app)
    await teacher.post('/api/auth/register').send({
      name: 'Ada',
      email: 'ada@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    const created = await teacher.post('/api/courses').send({
      title: 'Foundations of Chemistry',
      description: 'Atoms and bonds.',
      subject: 'Chemistry',
      lessons: ['The periodic table'],
    })
    expect(created.status).toBe(201)
    const courseId = created.body.course.id as string

    const other = request.agent(app)
    await other.post('/api/auth/register').send({
      name: 'Ben',
      email: 'ben@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    const forbidden = await other.delete(`/api/courses/${courseId}`)
    expect(forbidden.status).toBe(403)
    expect(await teacher.get('/api/courses')).toMatchObject({
      status: 200,
      body: { courses: [expect.objectContaining({ id: courseId, enrollmentCount: 0 })] },
    })
  })

  it('lets a student enroll only themselves, and lets a researcher delete any course', async () => {
    const teacher = request.agent(app)
    await teacher.post('/api/auth/register').send({
      name: 'Ada',
      email: 'ada@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    const created = await teacher.post('/api/courses').send({
      title: 'Motion',
      description: 'How objects move.',
      subject: 'Physics',
      lessons: [],
    })
    const courseId = created.body.course.id as string

    const amina = request.agent(app)
    await amina.post('/api/auth/register').send({
      name: 'Amina',
      email: 'amina@school.test',
      password: PASSWORD,
      role: 'student',
    })
    expect((await amina.post('/api/enrollments').send({ courseId })).status).toBe(201)
    expect((await amina.post('/api/enrollments').send({ courseId })).status).toBe(201)

    const jean = request.agent(app)
    await jean.post('/api/auth/register').send({
      name: 'Jean',
      email: 'jean@school.test',
      password: PASSWORD,
      role: 'student',
    })
    const jeanRows = await jean.get('/api/enrollments')
    expect(jeanRows.body.enrollments).toEqual([])
    const aminaRows = await amina.get('/api/enrollments')
    expect(aminaRows.body.enrollments).toEqual([
      expect.objectContaining({ courseId, userId: expect.any(String) }),
    ])

    const listed = await jean.get('/api/courses')
    expect(listed.body.courses[0].enrollmentCount).toBe(1)

    const researcher = request.agent(app)
    await researcher.post('/api/auth/register').send({
      name: 'Office',
      email: 'office@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    // Promote the account the way the seed script would: direct role update.
    db.prepare('UPDATE users SET role = ? WHERE email = ?').run('researcher', 'office@school.test')
    const removed = await researcher.delete(`/api/courses/${courseId}`)
    expect(removed.status).toBe(200)
    expect((await teacher.get('/api/courses')).body.courses).toEqual([])
  })

  it('requires a login before course data', async () => {
    const res = await request(app).get('/api/courses')
    expect(res.status).toBe(401)
  })

  it('rate limits repeated login attempts', async () => {
    const limited = makeTestApp(1)
    const first = await request(limited.app).post('/api/auth/login').send({
      email: 'amina@school.test',
      password: PASSWORD,
    })
    const second = await request(limited.app).post('/api/auth/login').send({
      email: 'amina@school.test',
      password: PASSWORD,
    })
    expect(first.status).toBe(401)
    expect(second.status).toBe(429)
    limited.db.close()
  })
})
