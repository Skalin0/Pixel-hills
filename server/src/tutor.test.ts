import type { Express } from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import type { TutorFetch } from '../../src/tutor/gemini.ts'
import { createApp } from './app.ts'
import { migrate, openDatabase, type Sqlite } from './db.ts'

const PASSWORD = 'horse-battery'

function tutorApp(fetchImpl?: TutorFetch, apiKey = ''): { app: Express; db: Sqlite } {
  const db = openDatabase(':memory:')
  migrate(db)
  const app = createApp({
    db,
    jwtSecret: 'test-secret-at-least-16',
    bcryptRounds: 4,
    secureCookies: false,
    clientOrigins: ['http://localhost:5194'],
    authRateLimit: 1000,
    trustProxy: false,
    tutor: { apiKey, model: 'gemini-3.5-flash-lite', fetchImpl, rateLimit: 1000, hourlyCap: 1 },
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
    expect(String(res.body.reply).toLowerCase()).toContain('left')
    db.close()
  })

  it('asks Gemini and keeps the reply on the open subject', async () => {
    let calls = 0
    const fetchImpl: TutorFetch = async (url, init) => {
      expect(url.startsWith('https://generativelanguage.googleapis.com/')).toBe(true)
      expect(url).not.toContain('test-key')
      expect(init?.headers?.['x-goog-api-key']).toBe('test-key')
      const body = JSON.parse(init?.body ?? '{}') as { system_instruction?: { parts?: Array<{ text?: string }> } }
      expect(body.system_instruction?.parts?.[0]?.text).toContain('chemistry only')
      calls += 1
      return geminiReply(
        'Ice floats because solid water is less dense than liquid water. The solid locks into an open pattern.',
      )
    }
    const { app, db } = tutorApp(fetchImpl, 'test-key')
    const res = await request(app).post('/api/tutor').send({
      message: 'Why does ice float?',
      page: 'chemistry',
      lang: 'en',
    })
    expect(res.status).toBe(200)
    expect(calls).toBe(1)
    expect(res.body.source).toBe('model')
    expect(String(res.body.reply).toLowerCase()).toContain('less dense')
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
    })
    expect(quiz.status).toBe(200)
    expect(quiz.body.source).toBe('refused')
    expect(String(quiz.body.reply)).toContain('will not give a test answer')

    const other = await request(app).post('/api/tutor').send({
      message: 'What is sodium?',
      page: 'biology',
      lang: 'en',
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
    const agent = request.agent(app)
    const registered = await agent.post('/api/auth/register').send({
      name: 'Amina',
      email: 'amina@school.test',
      password: PASSWORD,
      role: 'student',
    })
    expect(registered.status).toBe(201)
    const form = await agent.get('/api/study/consent-form')
    const accepted = await agent.post('/api/study/consent').send({ version: form.body.version })
    expect(accepted.status).toBe(201)
    db.prepare(`UPDATE participants SET study_group = 'control' WHERE id = ?`).run(accepted.body.participant.id)

    const res = await agent.post('/api/tutor').send({
      message: 'Why is the heart on the left?',
      page: 'biology',
      lang: 'en',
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
      return geminiReply('The heart sits toward the person’s left, and the left side pumps blood to the body. What does the right side pump?')
    }
    const { app, db } = tutorApp(fetchImpl, 'test-key')
    const first = await request(app).post('/api/tutor').send({
      message: 'Why is the heart on the left?',
      page: 'biology',
      lang: 'en',
    })
    const second = await request(app).post('/api/tutor').send({
      message: 'Why is the heart on the left?',
      page: 'biology',
      lang: 'en',
    })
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
