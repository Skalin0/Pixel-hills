import type { Express } from 'express'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from './app.ts'
import { migrate, openDatabase, type Sqlite } from './db.ts'

const PASSWORD = 'horse-battery'

function makeTestApp(): { app: Express; db: Sqlite } {
  const db = openDatabase(':memory:')
  migrate(db)
  const app = createApp({
    db,
    jwtSecret: 'test-secret-at-least-16',
    bcryptRounds: 4,
    secureCookies: false,
    clientOrigins: ['http://localhost:5194'],
    teacherSignupCode: 'test-teacher-code',
    authRateLimit: 1000,
    trustProxy: false,
  })
  return { app, db }
}

async function register(app: Express, email: string, role: 'student' | 'teacher' | 'researcher', name: string) {
  const agent = request.agent(app)
  const res = await agent.post('/api/auth/register').send({ name, email, password: PASSWORD, role, teacherCode: role === 'teacher' ? 'test-teacher-code' : undefined })
  expect(res.status).toBe(201)
  return agent
}

describe('consent, groups, and module access', () => {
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

  it('blocks a student until they accept the current consent form', async () => {
    const student = await register(app, 'amina@school.test', 'student', 'NameShouldNotLeak')
    const before = await student.get('/api/study/me')
    expect(before.body.consentRequired).toBe(true)
    expect(before.body.participant).toBeNull()

    const blocked = await student.get('/api/study/modules/biology')
    expect(blocked.status).toBe(403)
    expect(blocked.body.code).toBe('consent_required')

    const stale = await student.post('/api/study/consent').send({ version: 'not-current' })
    expect(stale.status).toBe(409)

    const form = await student.get('/api/study/consent-form')
    const accepted = await student.post('/api/study/consent').send({ version: form.body.version })
    expect(accepted.status).toBe(201)
    expect(accepted.body.participant.id).toMatch(/^P-\d{4}$/)
    expect(['lab', 'control']).toContain(accepted.body.participant.group)

    const again = await student.post('/api/study/consent').send({ version: form.body.version })
    expect(again.body.participant.id).toBe(accepted.body.participant.id)
    const consentRows = db.prepare('SELECT COUNT(*) AS count FROM consent_records').get() as {
      count: number
    }
    expect(consentRows.count).toBe(1)
  })

  it('assigns groups so the two arms stay within one participant of each other', async () => {
    const form = await request(app).get('/api/health')
    expect(form.status).toBe(200)
    const version = (await (await register(app, 'seed@school.test', 'student', 'Seed')).get('/api/study/consent-form'))
      .body.version as string

    const ids: string[] = []
    for (let i = 0; i < 5; i += 1) {
      const agent = await register(app, `s${i}@school.test`, 'student', `Student ${i}`)
      const res = await agent.post('/api/study/consent').send({ version })
      expect(res.status).toBe(201)
      ids.push(res.body.participant.group as string)
    }
    // The first register above also needs consent to be in the count. Accept for seed too.
    const seed = request.agent(app)
    await seed.post('/api/auth/login').send({ email: 'seed@school.test', password: PASSWORD })
    await seed.post('/api/study/consent').send({ version })

    const rows = db.prepare('SELECT study_group, COUNT(*) AS count FROM participants GROUP BY study_group').all() as Array<{
      study_group: string
      count: number
    }>
    const lab = rows.find((row) => row.study_group === 'lab')?.count ?? 0
    const control = rows.find((row) => row.study_group === 'control')?.count ?? 0
    expect(lab + control).toBe(6)
    expect(Math.abs(lab - control)).toBeLessThanOrEqual(1)
    expect(ids).toHaveLength(5)
  })

  it('lets the researcher assign a class manually and hides names from the participant list', async () => {
    const office = request.agent(app)
    await office.post('/api/auth/register').send({
      name: 'Office',
      email: 'office@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    db.prepare(`UPDATE users SET role = 'researcher' WHERE email = ?`).run('office@school.test')

    const policy = await office.put('/api/researcher/assignment').send({ mode: 'manual', group: 'control' })
    expect(policy.status).toBe(200)
    expect(policy.body).toMatchObject({ mode: 'manual', group: 'control' })

    const student = await register(app, 'secret-student@school.test', 'student', 'NameShouldNotLeak')
    const version = (await student.get('/api/study/consent-form')).body.version as string
    const accepted = await student.post('/api/study/consent').send({ version })
    expect(accepted.body.participant.group).toBe('control')
    const participantId = accepted.body.participant.id as string

    const biology = await student.get('/api/study/modules/biology')
    const reaction = await student.get('/api/study/modules/reaction-lab')
    const physics = await student.get('/api/study/modules/physics')
    expect(biology.status).toBe(403)
    expect(biology.body.code).toBe('control_group')
    expect(reaction.body.code).toBe('control_group')
    expect(physics.body.code).toBe('control_group')

    const list = await office.get('/api/researcher/participants')
    const body = JSON.stringify(list.body)
    expect(body).not.toContain('NameShouldNotLeak')
    expect(body).not.toContain('secret-student@school.test')
    expect(body).not.toContain('user_id')
    expect(list.body.participants).toEqual([
      expect.objectContaining({
        participantId,
        group: 'control',
        assignmentMethod: 'manual',
        status: 'in_progress',
        consent: expect.objectContaining({ version }),
      }),
    ])

    const moved = await office.patch(`/api/researcher/participants/${participantId}`).send({ group: 'lab' })
    expect(moved.status).toBe(200)
    expect(moved.body.assignmentMethod).toBe('manual')
    expect((await student.get('/api/study/modules/physics')).status).toBe(200)

    const teacher = await register(app, 'ada@school.test', 'teacher', 'Ada')
    expect((await teacher.get('/api/study/modules/biology')).status).toBe(200)
    expect((await request(app).get('/api/study/modules/biology')).status).toBe(401)
  })

  it('refuses the participant list to a student', async () => {
    const student = await register(app, 'amina@school.test', 'student', 'Amina')
    expect((await student.get('/api/researcher/participants')).status).toBe(403)
  })
})
