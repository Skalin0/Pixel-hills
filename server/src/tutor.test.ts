import type { Express } from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import type { TutorFetch } from '../../src/tutor/gemini.ts'
import type { FetchLike } from '../../src/tutor/lookup.ts'
import { createApp } from './app.ts'
import { migrate, openDatabase, type Sqlite } from './db.ts'

const PASSWORD = 'horse-battery'
const CODE = 'kivu-2026'

const noLookup: FetchLike = async () => ({ ok: false, json: async () => ({}) })

function tutorApp(fetchImpl?: TutorFetch, apiKey = '', hourlyCap = 240): { app: Express; db: Sqlite } {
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
    tutor: { apiKey, model: 'gemini-3.5-flash-lite', classCode: CODE, fetchImpl, lookupFetch: noLookup, rateLimit: 1000, hourlyCap },
  })
  return { app, db }
}

function geminiReply(text: string): { ok: true; json: () => Promise<unknown> } {
  return {
    ok: true,
    json: async () => ({
      candidates: [{ content: { parts: [{ text: JSON.stringify({ decision: 'answer', text }) }] } }],
    }),
  }
}

const ICE = 'Ice floats because solid water is less dense than liquid water. The solid locks into an open pattern.'
const HEART = 'The heart sits toward the person’s left, and the left side pumps blood to the body. What does the right side pump?'

async function student(app: Express, db: Sqlite, group: 'lab' | 'control') {
  const agent = request.agent(app)
  const registered = await agent.post('/api/auth/register').send({
    name: 'Amina',
    email: `amina-${group}@school.test`,
    password: PASSWORD,
    role: 'student',
  })
  expect(registered.status).toBe(201)
  const form = await agent.get('/api/study/consent-form')
  const accepted = await agent.post('/api/study/consent').send({ version: form.body.version })
  expect(accepted.status).toBe(201)
  db.prepare('UPDATE participants SET study_group = ? WHERE id = ?').run(group, accepted.body.participant.id)
  return agent
}

describe('tutor route', () => {
  it('answers from the lab notes when no key is set', async () => {
    const { app, db } = tutorApp()
    const res = await request(app).post('/api/tutor').send({
      message: 'Why is the heart on the left?',
      page: 'biology',
      lang: 'en',
    })
    expect(res.status).toBe(200)
    expect(res.body.source).toBe('notes')
    expect(res.body.gemini).toBe('off')
    expect(String(res.body.reply).toLowerCase()).toContain('left')
    db.close()
  })

  it('keeps anonymous questions away from Gemini until the class code is given', async () => {
    let calls = 0
    const fetchImpl: TutorFetch = async (url, init) => {
      expect(url.startsWith('https://generativelanguage.googleapis.com/')).toBe(true)
      expect(url).not.toContain('test-key')
      expect(init?.headers?.['x-goog-api-key']).toBe('test-key')
      const body = JSON.parse(init?.body ?? '{}') as { system_instruction?: { parts?: Array<{ text?: string }> } }
      expect(body.system_instruction?.parts?.[0]?.text).toContain('chemistry only')
      calls += 1
      return geminiReply(ICE)
    }
    const { app, db } = tutorApp(fetchImpl, 'test-key')
    const question = { message: 'Why does ice float?', page: 'chemistry', lang: 'en' }

    const none = await request(app).post('/api/tutor').send(question)
    expect(none.body.gemini).toBe('needs_code')
    expect(none.body.source).not.toBe('model')
    expect(calls).toBe(0)

    const wrong = await request(app).post('/api/tutor').send({ ...question, classCode: 'nyungwe' })
    expect(wrong.body.gemini).toBe('wrong_code')
    expect(calls).toBe(0)

    const right = await request(app).post('/api/tutor').send({ ...question, classCode: ' KIVU-2026 ' })
    expect(right.status).toBe(200)
    expect(right.body.gemini).toBe('on')
    expect(right.body.source).toBe('model')
    expect(String(right.body.reply).toLowerCase()).toContain('less dense')
    expect(calls).toBe(1)
    db.close()
  })

  it('lets a signed-in lab student use Gemini without the class code', async () => {
    const fetchImpl: TutorFetch = async () => geminiReply(HEART)
    const { app, db } = tutorApp(fetchImpl, 'test-key')
    const agent = await student(app, db, 'lab')
    const res = await agent.post('/api/tutor').send({ message: 'Why is the heart on the left?', page: 'biology', lang: 'en' })
    expect(res.body.gemini).toBe('on')
    expect(res.body.source).toBe('model')
    db.close()
  })

  it('does not call Gemini for a test answer or another subject', async () => {
    const fetchImpl: TutorFetch = async () => {
      throw new Error('the model should not be called')
    }
    const { app, db } = tutorApp(fetchImpl, 'test-key')
    const quiz = await request(app).post('/api/tutor').send({
      message: 'What is the correct option on the pre-test?',
      page: 'physics',
      lang: 'en',
      classCode: CODE,
    })
    expect(quiz.status).toBe(200)
    expect(quiz.body.source).toBe('refused')
    expect(String(quiz.body.reply)).toContain('will not give a test answer')

    const other = await request(app).post('/api/tutor').send({
      message: 'What is sodium?',
      page: 'biology',
      lang: 'en',
      classCode: CODE,
    })
    expect(other.body.source).toBe('refused')
    expect(String(other.body.reply).toLowerCase()).toContain('chemistry')
    db.close()
  })

  it('does not give the model to the textbook group', async () => {
    const fetchImpl: TutorFetch = async () => {
      throw new Error('the model should not be called')
    }
    const { app, db } = tutorApp(fetchImpl, 'test-key')
    const agent = await student(app, db, 'control')
    const res = await agent.post('/api/tutor').send({
      message: 'Why is the heart on the left?',
      page: 'biology',
      lang: 'en',
      classCode: CODE,
    })
    expect(res.status).toBe(200)
    expect(res.body.source).toBe('refused')
    expect(String(res.body.reply)).toContain('textbook group')
    db.close()
  })

  it('stops calling Gemini after the hourly cap and uses the lab notes', async () => {
    let calls = 0
    const fetchImpl: TutorFetch = async () => {
      calls += 1
      return geminiReply(HEART)
    }
    const { app, db } = tutorApp(fetchImpl, 'test-key', 1)
    const question = { message: 'Why is the heart on the left?', page: 'biology', lang: 'en', classCode: CODE }
    const first = await request(app).post('/api/tutor').send(question)
    const second = await request(app).post('/api/tutor').send(question)
    expect(first.body.source).toBe('model')
    expect(second.body.source).toBe('notes')
    expect(calls).toBe(1)
    db.close()
  })

  it('rejects a page that is not a lab', async () => {
    const { app, db } = tutorApp()
    const res = await request(app).post('/api/tutor').send({ message: 'Hello', page: 'sports', lang: 'en' })
    expect(res.status).toBe(400)
    db.close()
  })
})
