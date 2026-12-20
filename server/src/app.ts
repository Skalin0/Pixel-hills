import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express, { type Express, type NextFunction, type Request, type Response } from 'express'
import type { Sqlite } from './db.ts'
import { makeDummyHash } from './passwords.ts'
import { authRouter } from './routes/auth.ts'
import { coursesRouter } from './routes/courses.ts'
import { enrollmentsRouter } from './routes/enrollments.ts'
import { eventsRouter } from './routes/events.ts'
import { researcherRouter } from './routes/researcher.ts'
import { studyRouter } from './routes/study.ts'
import { surveyRouter } from './routes/survey.ts'
import { testsRouter } from './routes/tests.ts'
import { tutorRouter, type TutorRouteOptions } from './routes/tutor.ts'

export interface AppOptions {
  db: Sqlite
  jwtSecret: string
  bcryptRounds: number
  secureCookies: boolean
  clientOrigins: string[]
  authRateLimit: number
  teacherSignupCode?: string
  trustProxy: boolean
  contentDir?: string
  eventRateLimit?: number
  eventCapPerParticipant?: number
  studyJoinCode?: string | null
  tutor?: TutorRouteOptions
}

export function createApp(options: AppOptions): Express {
  const app = express()
  app.disable('x-powered-by')
  if (options.trustProxy) app.set('trust proxy', 1)
  app.use(express.json({ limit: '32kb' }))
  app.use(cookieParser())
  app.use(
    cors({
      credentials: true,
      origin(origin, callback) {
        // Missing Origin: server-side tools and same-host requests.
        if (!origin || options.clientOrigins.includes(origin)) {
          callback(null, true)
          return
        }
        callback(null, false)
      },
    }),
  )

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true })
  })

  const dummyHash = makeDummyHash(options.bcryptRounds)
  app.use(
    '/api/auth',
    authRouter({
      db: options.db,
      jwtSecret: options.jwtSecret,
      bcryptRounds: options.bcryptRounds,
      dummyHash,
      secureCookies: options.secureCookies,
      authRateLimit: options.authRateLimit,
      teacherSignupCode: options.teacherSignupCode?.trim() ?? '',
    }),
  )
  const contentDir =
    options.contentDir ?? join(dirname(fileURLToPath(import.meta.url)), '../../content')
  app.use('/api/courses', coursesRouter(options.db, options.jwtSecret))
  app.use('/api/enrollments', enrollmentsRouter(options.db, options.jwtSecret))
  app.use('/api/study', studyRouter(options.db, options.jwtSecret, contentDir, options.studyJoinCode))
  app.use('/api/researcher', researcherRouter(options.db, options.jwtSecret))
  app.use('/api/tests', testsRouter(options.db, options.jwtSecret, contentDir))
  app.use(
    '/api/events',
    eventsRouter(options.db, options.jwtSecret, options.eventRateLimit ?? 30, options.eventCapPerParticipant ?? 20_000),
  )
  app.use('/api/survey', surveyRouter(options.db, options.jwtSecret, contentDir))
  app.use(
    '/api/tutor',
    tutorRouter(options.db, options.jwtSecret, options.tutor ?? { apiKey: '', model: 'gemini-3.5-flash-lite' }),
  )

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'unknown error'
    console.error(`request failed: ${message}`)
    res.status(500).json({ error: 'Something went wrong.' })
  })

  return app
}
