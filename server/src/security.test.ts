import { randomUUID } from 'node:crypto'
import type { Express } from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from './app.ts'
import { migrate, openDatabase, type Sqlite } from './db.ts'

const PASSWORD = 'horse-battery'

function makeApp(studyJoinCode: string | null | undefined, eventCapPerParticipant?: number): { app: Express; db: Sqlite } {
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
    eventCapPerParticipant,
    studyJoinCode,
  })
  return { app, db }
}

async function registered(app: Express, email: string) {
  const agent = request.agent(app)
  const res = await agent.post('/api/auth/register').send({ name: 'Amina', email, password: PASSWORD, role: 'student' })
  expect(res.status).toBe(201)
  const form = await agent.get('/api/study/consent-form')
  return { agent, version: form.body.version as string, rule: form.body.joinCode as string }
}

describe('study enrollment and event limits', () => {
  it('needs the study code before a student joins', async () => {
    const { app, db } = makeApp('kivu-class')
    const { agent, version, rule } = await registered(app, 'amina@school.test')
    expect(rule).toBe('required')

    const missing = await agent.post('/api/study/consent').send({ version })
    expect(missing.status).toBe(403)
    expect(missing.body.code).toBe('join_code')
    const wrong = await agent.post('/api/study/consent').send({ version, joinCode: 'guess-one' })
    expect(wrong.status).toBe(403)
    const count = db.prepare('SELECT COUNT(*) AS count FROM participants').get() as { count: number }
    expect(count.count).toBe(0)

    const right = await agent.post('/api/study/consent').send({ version, joinCode: 'KIVU-CLASS' })
    expect(right.status).toBe(201)
    const again = await agent.post('/api/study/consent').send({ version })
    expect(again.status).toBe(201)
    db.close()
  })

  it('keeps enrollment closed when production has no study code', async () => {
    const { app, db } = makeApp(null)
    const { agent, version, rule } = await registered(app, 'amina@school.test')
    expect(rule).toBe('closed')
    const res = await agent.post('/api/study/consent').send({ version, joinCode: 'anything' })
    expect(res.status).toBe(403)
    expect(res.body.code).toBe('study_closed')
    db.close()
  })

  it('stops storing events once a participant reaches the cap', async () => {
    const { app, db } = makeApp(undefined, 3)
    const { agent, version } = await registered(app, 'amina@school.test')
    expect((await agent.post('/api/study/consent').send({ version })).status).toBe(201)
    const event = () => ({
      id: randomUUID(),
      type: 'module_opened',
      payload: { module: 'biology' },
      timestamp: Date.now(),
    })
    const first = await agent.post('/api/events').send({ events: [event(), event()] })
    expect(first.body.acceptedIds).toHaveLength(2)
    const second = await agent.post('/api/events').send({ events: [event(), event()] })
    expect(second.status).toBe(201)
    expect(second.body.acceptedIds).toHaveLength(1)
    expect(second.body.rejectedIds).toHaveLength(1)
    const stored = db.prepare('SELECT COUNT(*) AS count FROM events').get() as { count: number }
    expect(stored.count).toBe(3)
    db.close()
  })
})
