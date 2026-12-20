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
  })
  return { app, db }
}

async function researcher(app: Express, db: Sqlite) {
  const office = request.agent(app)
  await office.post('/api/auth/register').send({
    name: 'Office',
    email: 'office@school.test',
    password: PASSWORD,
    role: 'teacher',
    teacherCode: 'test-teacher-code',
  })
  db.prepare(`UPDATE users SET role = 'researcher' WHERE email = ?`).run('office@school.test')
  return office
}

async function consented(app: Express, db: Sqlite, email: string, group: 'lab' | 'control') {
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
  const participantId = accepted.body.participant.id as string
  db.prepare(`UPDATE participants SET study_group = ? WHERE id = ?`).run(group, participantId)
  return participantId
}

function addAttempt(
  db: Sqlite,
  participantId: string,
  kind: 'pre' | 'post' | 'practice',
  score: number,
  durationMs: number,
) {
  const id = randomUUID()
  db.prepare(
    `INSERT INTO test_attempts (
      id, participant_id, kind, topic, shuffle_seed, question_order_json, option_orders_json,
      started_at, submitted_at, duration_ms, score, score_max
    ) VALUES (?, ?, ?, NULL, 'seed', '[]', '{}', 1, 2, ?, ?, 10)`,
  ).run(id, participantId, kind, durationMs, score)
  return id
}

describe('researcher export', () => {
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

  it('exports anonymous scores, answers, events, and survey text', async () => {
    const labA = await consented(app, db, 'a@school.test', 'lab')
    const labB = await consented(app, db, 'b@school.test', 'lab')
    const control = await consented(app, db, 'c@school.test', 'control')
    const preA = addAttempt(db, labA, 'pre', 4, 1000)
    addAttempt(db, labA, 'post', 8, 2000)
    addAttempt(db, labB, 'pre', 6, 1100)
    addAttempt(db, labB, 'post', 8, 2100)
    addAttempt(db, control, 'pre', 5, 1500)
    const practice = addAttempt(db, labA, 'practice', 9, 500)
    db.prepare(
      'INSERT INTO test_answers (attempt_id, question_id, selected_index, correct) VALUES (?, ?, ?, ?)',
    ).run(preA, 'chem-01', 1, 1)
    db.prepare(
      'INSERT INTO test_answers (attempt_id, question_id, selected_index, correct) VALUES (?, ?, ?, ?)',
    ).run(practice, 'practice-only', 0, 1)
    db.prepare(
      `INSERT INTO events (id, participant_id, type, payload_json, timestamp)
       VALUES (?, ?, 'module_time', ?, 1), (?, ?, 'reaction_run', ?, 2)`,
    ).run(
      randomUUID(),
      labA,
      JSON.stringify({ module: 'study-materials', activeMs: 15000 }),
      randomUUID(),
      labA,
      JSON.stringify({ equation: '2H2 + O2', pair: 'H+O' }),
    )
    db.prepare(
      `INSERT INTO survey_responses (id, participant_id, form, answers_json, sus_score, submitted_at)
       VALUES (?, ?, 'lab', ?, 80, 20)`,
    ).run(randomUUID(), labA, JSON.stringify({ 'sus-01': 5, 'lab-helpful': '=1+1' }))

    const office = await researcher(app, db)
    const tests = await office.get('/api/researcher/export/tests')
    expect(tests.status).toBe(200)
    expect(tests.headers['content-type']).toContain('text/csv')
    expect(tests.text).not.toContain('NameShouldNotLeak')
    expect(tests.text).not.toContain('@school.test')
    expect(tests.text).toContain(`${labA},lab,4,10,1000,8,10,2000,4`)
    expect(tests.text).toContain(`${control},control,5,10,1500,,,,`)

    const responses = await office.get('/api/researcher/export/responses')
    expect(responses.text).toContain(`${labA},lab,pre,chem-01,1,1`)
    expect(responses.text).not.toContain('practice-only')

    const events = await office.get('/api/researcher/export/events')
    expect(events.text).toContain(`${labA},lab,0,0,0,15000,15000,0,1,0,0,0`)

    const surveys = await office.get('/api/researcher/export/surveys')
    expect(surveys.text).toContain("'=1+1")
    expect(surveys.headers['content-disposition']).toContain('pixel-hills-surveys.csv')

    const summary = await office.get('/api/researcher/summary')
    const lab = summary.body.groups.find((group: { group: string }) => group.group === 'lab')
    expect(lab.size).toBe(2)
    expect(lab.gain).toMatchObject({ n: 2, mean: 3 })
    expect(lab.gain.sd).toBeCloseTo(Math.sqrt(2), 5)
    expect(summary.body.groups.find((group: { group: string }) => group.group === 'control').gain.n).toBe(0)

    const student = request.agent(app)
    await student.post('/api/auth/login').send({ email: 'a@school.test', password: PASSWORD })
    expect((await student.get('/api/researcher/export/participants')).status).toBe(403)
    expect((await request(app).get('/api/researcher/export/tests')).status).toBe(401)
    expect((await office.get('/api/researcher/export/passwords')).status).toBe(404)
  })
})
