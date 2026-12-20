import type { Express } from 'express'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from './app.ts'
import { migrate, openDatabase, type Sqlite } from './db.ts'
import { loadQuestionBank } from './questions.ts'
import { scoreAnswers } from './scoring.ts'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PASSWORD = 'horse-battery'
const contentDir = join(dirname(fileURLToPath(import.meta.url)), '../../content')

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
    contentDir,
  })
  return { app, db }
}

async function consentedStudent(app: Express, email: string) {
  const agent = request.agent(app)
  const registered = await agent.post('/api/auth/register').send({
    name: 'Amina',
    email,
    password: PASSWORD,
    role: 'student',
  })
  expect(registered.status).toBe(201)
  const form = await agent.get('/api/study/consent-form')
  const accepted = await agent.post('/api/study/consent').send({ version: form.body.version })
  expect(accepted.status).toBe(201)
  return agent
}

function answersFor(body: { questions: Array<{ id: string; choices: unknown[] }> }) {
  return body.questions.map((question) => ({ questionId: question.id, choicePosition: 0 }))
}

describe('published question files', () => {
  it('does not include the answer key', () => {
    const dir = join(contentDir, 'questions')
    const files = readdirSync(dir).filter((name) => name.endsWith('.json') && name !== 'answer-key.json')
    expect(files.length).toBeGreaterThan(0)
    for (const name of files) {
      const text = readFileSync(join(dir, name), 'utf8')
      expect(text).not.toContain('correctIndex')
      expect(text).not.toContain('explanation')
    }
  })
})

describe('pre-test and post-test rules', () => {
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

  it('allows one pre-test and one post-test, hides answers, and keeps the same question set', async () => {
    const student = await consentedStudent(app, 'amina@school.test')
    const status = await student.get('/api/tests/status')
    expect(status.body.post.state).toBe('locked')
    expect((await student.post('/api/tests/start').send({ kind: 'post' })).status).toBe(403)

    const first = await student.post('/api/tests/start').send({ kind: 'pre' })
    const second = await student.post('/api/tests/start').send({ kind: 'pre' })
    expect(second.body.attemptId).toBe(first.body.attemptId)

    const open = await student.get(`/api/tests/${first.body.attemptId}`)
    const raw = JSON.stringify(open.body)
    expect(raw).not.toContain('correctIndex')
    expect(raw).not.toContain('explanation')
    expect(open.body.questions.length).toBe(30)

    const incomplete = await student.post(`/api/tests/${first.body.attemptId}/submit`).send({
      answers: answersFor(open.body).slice(0, 2),
    })
    expect(incomplete.status).toBe(400)

    const submitted = await student
      .post(`/api/tests/${first.body.attemptId}/submit`)
      .send({ answers: answersFor(open.body) })
    expect(submitted.status).toBe(200)
    expect(submitted.body).toEqual({ submitted: true })
    expect(submitted.body.score).toBeUndefined()

    const again = await student.post('/api/tests/start').send({ kind: 'pre' })
    expect(again.status).toBe(409)

    const post = await student.post('/api/tests/start').send({ kind: 'post' })
    expect(post.status).toBe(201)
    const postOpen = await student.get(`/api/tests/${post.body.attemptId}`)
    const preIds = (open.body.questions as Array<{ id: string }>).map((question) => question.id).sort()
    const postIds = (postOpen.body.questions as Array<{ id: string }>).map((question) => question.id).sort()
    expect(postIds).toEqual(preIds)

    const stored = db
      .prepare('SELECT score, score_max, question_order_json, option_orders_json FROM test_attempts WHERE id = ?')
      .get(first.body.attemptId) as {
      score: number
      score_max: number
      question_order_json: string
      option_orders_json: string
    }
    const questionIds = JSON.parse(stored.question_order_json) as string[]
    const optionOrders = JSON.parse(stored.option_orders_json) as Record<string, number[]>
    const bank = loadQuestionBank(contentDir).filter((question) => questionIds.includes(question.id))
    const expected = scoreAnswers(
      bank,
      optionOrders,
      (open.body.questions as Array<{ id: string }>).map((question) => ({
        questionId: question.id,
        choicePosition: 0,
      })),
    )
    expect(stored.score).toBe(expected.score)
    expect(stored.score_max).toBe(30)
    expect(stored.score_max).toBe(expected.max)

    const practice = await student.post('/api/tests/start').send({ kind: 'practice', topic: 'chemical-reactions' })
    const practiceOpen = await student.get(`/api/tests/${practice.body.attemptId}`)
    expect(practiceOpen.body.questions).toHaveLength(10)
    const practiceScore = await student
      .post(`/api/tests/${practice.body.attemptId}/submit`)
      .send({ answers: answersFor(practiceOpen.body) })
    expect(practiceScore.body.max).toBe(10)
    expect(typeof practiceScore.body.score).toBe('number')
    const practiceAgain = await student.post('/api/tests/start').send({ kind: 'practice', topic: 'chemical-reactions' })
    expect(practiceAgain.status).toBe(201)
    expect(practiceAgain.body.attemptId).not.toBe(practice.body.attemptId)
  })

  it('refuses tests for a teacher and a student who has not consented', async () => {
    const teacher = request.agent(app)
    await teacher.post('/api/auth/register').send({
      name: 'Ada',
      email: 'ada@school.test',
      password: PASSWORD,
      role: 'teacher',
      teacherCode: 'test-teacher-code',
    })
    expect((await teacher.get('/api/tests/status')).status).toBe(403)

    const student = request.agent(app)
    await student.post('/api/auth/register').send({
      name: 'Jean',
      email: 'jean@school.test',
      password: PASSWORD,
      role: 'student',
    })
    expect((await student.post('/api/tests/start').send({ kind: 'pre' })).status).toBe(403)
  })
})
