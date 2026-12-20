import { randomUUID } from 'node:crypto'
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
    eventRateLimit: 1000,
  })
  return { app, db }
}

async function consentedStudent(app: Express, email: string) {
  const agent = request.agent(app)
  const registered = await agent.post('/api/auth/register').send({
    name: 'NameShouldNotLeak',
    email,
    password: PASSWORD,
    role: 'student',
  })
  expect(registered.status).toBe(201)
  const form = await agent.get('/api/study/consent-form')
  const accepted = await agent.post('/api/study/consent').send({ version: form.body.version })
  expect(accepted.status).toBe(201)
  return { agent, participantId: accepted.body.participant.id as string }
}

describe('interaction events', () => {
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

  it('stores events under the participant id and sums active time once', async () => {
    const { agent, participantId } = await consentedStudent(app, 'amina@school.test')
    const timeId = randomUUID()
    const first = await agent.post('/api/events').send({
      events: [
        {
          id: timeId,
          type: 'module_time',
          payload: { module: 'study-materials', activeMs: 15000, name: 'NameShouldNotLeak' },
          timestamp: Date.now(),
        },
        {
          id: randomUUID(),
          type: 'module_time',
          payload: { module: 'study-materials', activeMs: 5000 },
          timestamp: Date.now(),
        },
        {
          id: randomUUID(),
          type: 'module_opened',
          payload: { module: 'study-materials' },
          timestamp: Date.now(),
        },
        {
          id: randomUUID(),
          type: 'element_selected',
          payload: { symbol: 'Na', atomicNumber: 11 },
          timestamp: Date.now(),
        },
      ],
    })
    expect(first.status).toBe(201)
    expect(first.body.acceptedIds).toHaveLength(4)

    const repeat = await agent.post('/api/events').send({
      events: [
        {
          id: timeId,
          type: 'module_time',
          payload: { module: 'study-materials', activeMs: 15000 },
          timestamp: Date.now(),
        },
      ],
    })
    expect(repeat.body.acceptedIds).toEqual([timeId])

    const stored = db.prepare('SELECT participant_id, payload_json FROM events WHERE id = ?').get(timeId) as {
      participant_id: string
      payload_json: string
    }
    expect(stored.participant_id).toBe(participantId)
    expect(stored.payload_json).not.toContain('NameShouldNotLeak')
    expect(db.prepare('SELECT COUNT(*) AS count FROM events').get()).toEqual({ count: 4 })

    const office = request.agent(app)
    await office.post('/api/auth/register').send({
      name: 'Office',
      email: 'office@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    db.prepare(`UPDATE users SET role = 'researcher' WHERE email = ?`).run('office@school.test')
    const report = await office.get('/api/researcher/time-on-task')
    const body = JSON.stringify(report.body)
    expect(body).not.toContain('NameShouldNotLeak')
    expect(body).not.toContain('amina@school.test')
    expect(report.body.participants).toEqual([
      expect.objectContaining({
        participantId,
        totalMs: 20000,
        modules: expect.objectContaining({ 'study-materials': 20000, 'reaction-lab': 0 }),
      }),
    ])
  })

  it('rejects a bad event without dropping the valid one, and refuses other roles', async () => {
    const { agent } = await consentedStudent(app, 'jean@school.test')
    const good = randomUUID()
    const bad = randomUUID()
    const mixed = await agent.post('/api/events').send({
      events: [
        { id: good, type: 'projectile_run', payload: { angle: 45, speed: 30, gravity: 9.8 }, timestamp: Date.now() },
        { id: bad, type: 'projectile_run', payload: { angle: 45 }, timestamp: Date.now() },
      ],
    })
    expect(mixed.status).toBe(201)
    expect(mixed.body.acceptedIds).toEqual([good])
    expect(mixed.body.rejectedIds).toEqual([bad])

    const teacher = request.agent(app)
    await teacher.post('/api/auth/register').send({
      name: 'Ada',
      email: 'ada@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    expect((await teacher.post('/api/events').send({ events: [] })).status).toBe(403)
    expect((await teacher.get('/api/researcher/time-on-task')).status).toBe(403)

    const unsigned = await request(app).post('/api/events').send({
      events: [{ id: randomUUID(), type: 'module_opened', payload: { module: 'biology' }, timestamp: Date.now() }],
    })
    expect(unsigned.status).toBe(401)

    const fresh = request.agent(app)
    await fresh.post('/api/auth/register').send({
      name: 'No Consent',
      email: 'fresh@school.test',
      password: PASSWORD,
      role: 'student',
    })
    const blocked = await fresh.post('/api/events').send({
      events: [{ id: randomUUID(), type: 'module_opened', payload: { module: 'biology' }, timestamp: Date.now() }],
    })
    expect(blocked.status).toBe(403)
  })
})
