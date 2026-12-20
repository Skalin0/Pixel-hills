import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import 'dotenv/config'
import express from 'express'
import { geminiModelName } from '../../src/tutor/gemini.ts'
import { createApp } from './app.ts'
import { migrate, openDatabase } from './db.ts'
import { readServerEnv } from './env.ts'

const env = readServerEnv()
mkdirSync(dirname(env.databasePath), { recursive: true })
const db = openDatabase(env.databasePath)
migrate(db)

const app = createApp({
  db,
  jwtSecret: env.jwtSecret,
  bcryptRounds: env.bcryptRounds,
  secureCookies: env.secureCookies,
  clientOrigins: env.clientOrigins,
  authRateLimit: 20,
  teacherSignupCode: process.env.TEACHER_SIGNUP_CODE?.trim() ?? '',
  trustProxy: env.trustProxy,
  studyJoinCode: env.studyJoinCode,
  tutor: {
    apiKey: process.env.GEMINI_API_KEY?.trim() ?? '',
    model: geminiModelName(process.env.GEMINI_MODEL),
    classCode: process.env.TUTOR_CLASS_CODE?.trim() ?? '',
  },
})

// A public host such as Render must set HOST=0.0.0.0. Local development stays on loopback.
const host = process.env.HOST?.trim() || '127.0.0.1'

if (process.env.SERVE_STATIC === '1') {
  const dist = join(process.cwd(), 'dist')
  if (!existsSync(join(dist, 'index.html'))) {
    throw new Error('SERVE_STATIC=1 needs a dist folder. Run npm run build first.')
  }
  app.use(express.static(dist))
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next()
      return
    }
    if (req.path.startsWith('/api')) {
      next()
      return
    }
    res.sendFile(join(dist, 'index.html'), (err) => {
      if (err) next(err)
    })
  })
}

app.listen(env.port, host, () => {
  console.log(`API listening on http://${host}:${env.port}`)
})
