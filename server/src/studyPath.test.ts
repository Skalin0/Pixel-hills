import { randomUUID } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Express } from 'express'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createApp } from './app.ts'
import { migrate, openDatabase, type Sqlite } from './db.ts'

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

async function register(app: Express, email: string, role: 'student' | 'teacher', name: string) {
  const agent = request.agent(app)
  const res = await agent.post('/api/auth/register').send({ name, email, password: PASSWORD, role, teacherCode: role === 'teacher' ? 'test-teacher-code' : undefined })
  expect(res.status).toBe(201)
  return agent
}

type Client = ReturnType<typeof request.agent>

async function consent(agent: Client) {
  const form = await agent.get('/api/study/consent-form')
  const accepted = await agent.post('/api/study/consent').send({ version: form.body.version })
  expect(accepted.status).toBe(201)
  return accepted.body.participant as { id: string; group: string }
}

async function submitPaper(agent: Client, kind: 'pre' | 'post') {
  const started = await agent.post('/api/tests/start').send({ kind })
  expect(started.status).toBe(201)
  const open = await agent.get(`/api/tests/${started.body.attemptId}`)
  const answers = (open.body.questions as Array<{ id: string }>).map((question) => ({
    questionId: question.id,
    choicePosition: 0,
  }))
  const submitted = await agent.post(`/api/tests/${started.body.attemptId}/submit`).send({ answers })
  expect(submitted.status).toBe(200)
  expect(submitted.body).toEqual({ submitted: true })
  const repeat = await agent.post(`/api/tests/${started.body.attemptId}/submit`).send({ answers })
  expect(repeat.status).toBe(409)
  expect(repeat.body.code).toBe('already_submitted')
  return started.body.attemptId as string
}

describe('study path from consent to export', () => {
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

  it('keeps names out of the export and records gain as post minus pre', async () => {
    const office = await register(app, 'office@school.test', 'teacher', 'Research Office')
    db.prepare(`UPDATE users SET role = 'researcher' WHERE email = ?`).run('office@school.test')

    expect((await office.put('/api/researcher/assignment').send({ mode: 'manual', group: 'control' })).status).toBe(200)
    const control = await register(app, 'control@school.test', 'student', 'NameShouldNotLeak')
    const controlParticipant = await consent(control)
    expect(controlParticipant.group).toBe('control')
    expect((await control.get('/api/study/modules/biology')).body.code).toBe('control_group')
    expect((await control.get('/api/study/modules/physics')).body.code).toBe('control_group')
    expect((await control.get('/api/study/modules/reaction-lab')).body.code).toBe('control_group')

    expect((await office.put('/api/researcher/assignment').send({ mode: 'manual', group: 'lab' })).status).toBe(200)
    const lab = await register(app, 'lab@school.test', 'student', 'AlsoHidden')
    const labParticipant = await consent(lab)
    expect(labParticipant.group).toBe('lab')
    expect((await lab.get('/api/study/modules/biology')).status).toBe(200)

    const logged = await lab.post('/api/events').send({
      events: [{ id: randomUUID(), type: 'module_opened', payload: { module: 'biology' }, timestamp: Date.now() }],
    })
    expect(logged.status).toBe(201)
    expect(logged.body.acceptedIds).toHaveLength(1)

    expect((await lab.get('/api/tests/status')).body.post.state).toBe('locked')
    await submitPaper(lab, 'pre')
    await submitPaper(lab, 'post')
    await submitPaper(control, 'pre')
    await submitPaper(control, 'post')

    const labSurvey = await lab.post('/api/survey').send({
      answers: {
        'sus-01': 5, 'sus-02': 1, 'sus-03': 5, 'sus-04': 1, 'sus-05': 5,
        'sus-06': 1, 'sus-07': 5, 'sus-08': 1, 'sus-09': 5, 'sus-10': 1,
        'lab-engagement': 4, 'lab-confidence': 4, 'lab-learning': 4,
      },
    })
    expect(labSurvey.body).toEqual({ submitted: true })
    const controlSurvey = await control.post('/api/survey').send({
      answers: {
        'control-clear': 4,
        'control-engaged': 3,
        'control-confidence': 4,
        'control-learning': 5,
      },
    })
    expect(controlSurvey.body).toEqual({ submitted: true })

    const tests = await office.get('/api/researcher/export/tests')
    expect(tests.headers['content-type']).toContain('text/csv')
    const text = tests.text
    expect(text).toContain(labParticipant.id)
    expect(text).toContain(controlParticipant.id)
    expect(text).not.toContain('NameShouldNotLeak')
    expect(text).not.toContain('AlsoHidden')
    expect(text).not.toContain('lab@school.test')
    expect(text).not.toContain('control@school.test')

    const cells = (line: string) => line.split(',').map((cell) => cell.trim())
    const csvNumber = (cell: string | undefined) => Number((cell ?? '').replace(/^'/, ''))
    const lines = text.trim().split(/\r?\n/)
    const header = cells(lines[0] ?? '')
    const gainAt = header.indexOf('gain')
    const preAt = header.indexOf('pre_score')
    const postAt = header.indexOf('post_score')
    const labLine = cells(lines.find((line) => line.startsWith(labParticipant.id)) ?? '')
    const computed = csvNumber(labLine[postAt]) - csvNumber(labLine[preAt])
    // A negative gain is prefixed with a quote so a spreadsheet does not treat it as a formula.
    expect(labLine[gainAt]?.startsWith("'")).toBe(computed < 0)
    expect(csvNumber(labLine[gainAt])).toBe(computed)

    const summary = await office.get('/api/researcher/summary')
    const labSummary = summary.body.groups.find((group: { group: string }) => group.group === 'lab')
    expect(labSummary.gain).toMatchObject({ n: 1, mean: csvNumber(labLine[gainAt]), sd: null })
    expect(labSummary.size).toBe(1)

    const events = await office.get('/api/researcher/export/events')
    expect(events.text).toContain(labParticipant.id)
    expect(events.text).not.toContain('AlsoHidden')
  })
})
