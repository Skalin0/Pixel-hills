import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import 'dotenv/config'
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
  trustProxy: env.trustProxy,
})

app.listen(env.port, '127.0.0.1', () => {
  console.log(`API listening on http://127.0.0.1:${env.port}`)
})
