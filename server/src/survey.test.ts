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
  expect(accepted.status).toBe(201)
  const participantId = accepted.body.participant.id as string
  db.prepare(`UPDATE participants SET study_group = ? WHERE id = ?`).run(group, participantId)
  return { agent, participantId }
}

function markPostSubmitted(db: Sqlite, participantId: string) {
  db.prepare(
    `INSERT INTO test_attempts (
      id, participant_id, kind, topic, shuffle_seed, question_order_json, option_orders_json,
      started_at, submitted_at, duration_ms, score, score_max
    ) VALUES (?, ?, 'post', NULL, 'seed', '[]', '{}', 1, 2, 1, 0, 1)`,
  ).run(randomUUID(), participantId)
}

function labAnswers(scorePattern: 'best' | 'all-five') {
  const positive = scorePattern === 'best' ? 5 : 5
  const negative = scorePattern === 'best' ? 1 : 5
  const answers: Record<string, number | string> = {
    'lab-engagement': 4,
    'lab-confidence': 5,
    'lab-learning': 4,
    'lab-helpful': 'The reaction animation. NameShouldNotLeak',
  }
  for (let index = 1; index <= 10; index += 1) {
    const id = `sus-${String(index).padStart(2, '0')}`
    answers[id] = index % 2 === 1 ? positive : negative
  }
  return answers
}

describe('post-study survey', () => {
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

  it('scores the lab survey once and hides the score and the comment from the student', async () => {
    const { agent, participantId } = await consented(app, db, 'lab@school.test', 'lab')
    expect((await agent.get('/api/survey')).body.state).toBe('locked')
    expect((await agent.post('/api/survey').send({ answers: labAnswers('best') })).status).toBe(403)

    markPostSubmitted(db, participantId)
    const ready = await agent.get('/api/survey')
    expect(ready.body.state).toBe('ready')
    expect(ready.body.form).toBe('lab')
    expect(JSON.stringify(ready.body)).not.toContain('susScore')
    expect(ready.body.items).toHaveLength(16)

    const submitted = await agent.post('/api/survey').send({ answers: labAnswers('best') })
    expect(submitted.status).toBe(200)
    expect(submitted.body).toEqual({ submitted: true })

    const again = await agent.post('/api/survey').send({ answers: labAnswers('best') })
    expect(again.status).toBe(409)

    const stored = db.prepare('SELECT sus_score, answers_json FROM survey_responses WHERE participant_id = ?').get(participantId) as {
      sus_score: number
      answers_json: string
    }
    expect(stored.sus_score).toBe(100)
    expect(stored.answers_json).toContain('reaction animation')
    const status = db.prepare('SELECT status FROM participants WHERE id = ?').get(participantId) as { status: string }
    expect(status.status).toBe('completed')

    const office = request.agent(app)
    await office.post('/api/auth/register').send({
      name: 'Office',
      email: 'office@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    db.prepare(`UPDATE users SET role = 'researcher' WHERE email = ?`).run('office@school.test')
    const report = await office.get('/api/researcher/surveys')
    const body = JSON.stringify(report.body)
    expect(body).not.toContain('NameShouldNotLeak')
    expect(body).not.toContain('lab@school.test')
    expect(body).not.toContain('reaction animation')
    expect(report.body.surveys).toEqual([
      expect.objectContaining({
        participantId,
        group: 'lab',
        status: 'completed',
        form: 'lab',
        susScore: 100,
      }),
    ])
    expect((await agent.get('/api/researcher/surveys')).status).toBe(403)
  })

  it('gives the control group a different form and no usability score', async () => {
    const { agent, participantId } = await consented(app, db, 'control@school.test', 'control')
    markPostSubmitted(db, participantId)
    const ready = await agent.get('/api/survey')
    expect(ready.body.form).toBe('control')
    expect(ready.body.items).toHaveLength(5)
    const wrong = await agent.post('/api/survey').send({ answers: labAnswers('all-five') })
    expect(wrong.status).toBe(400)

    const submitted = await agent.post('/api/survey').send({
      answers: {
        'control-clear': 4,
        'control-engaged': 3,
        'control-confidence': 4,
        'control-learning': 5,
      },
    })
    expect(submitted.body).toEqual({ submitted: true })
    const stored = db.prepare('SELECT form, sus_score FROM survey_responses WHERE participant_id = ?').get(participantId) as {
      form: string
      sus_score: number | null
    }
    expect(stored).toEqual({ form: 'control', sus_score: null })

    const teacher = request.agent(app)
    await teacher.post('/api/auth/register').send({
      name: 'Ada',
      email: 'ada@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    expect((await teacher.get('/api/survey')).status).toBe(403)
    expect((await request(app).get('/api/survey')).status).toBe(401)
  })
})