// Reads process.env once at startup. Nothing here is printed back out.

export interface ServerEnv {
  jwtSecret: string
  databasePath: string
  port: number
  bcryptRounds: number
  trustProxy: boolean
  clientOrigins: string[]
  secureCookies: boolean
  /** A code students type to join the study. Null closes enrollment; undefined leaves it open for development. */
  studyJoinCode: string | null | undefined
}

export interface DemoAccount {
  name: string
  email: string
  password: string
  role: 'student' | 'teacher' | 'researcher'
}

function required(name: string): string {
  const value = process.env[name]?.trim() ?? ''
  if (!value) throw new Error(`Set ${name} in .env (see .env.example).`)
  return value
}

function parsePort(value: string | undefined): number {
  if (value === undefined || value.trim() === '') return 5195
  const port = Number(value)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a whole number from 1 to 65535.')
  }
  return port
}

function parseRounds(value: string | undefined): number {
  if (value === undefined || value.trim() === '') return 10
  const rounds = Number(value)
  if (!Number.isInteger(rounds) || rounds < 4 || rounds > 15) {
    throw new Error('BCRYPT_ROUNDS must be a whole number from 4 to 15.')
  }
  return rounds
}

export function readServerEnv(): ServerEnv {
  const jwtSecret = required('JWT_SECRET')
  if (jwtSecret.length < 16) {
    throw new Error('JWT_SECRET must be at least 16 characters.')
  }
  const origins = (process.env.CLIENT_ORIGIN ??
    'http://localhost:5194,http://127.0.0.1:5194,http://[::1]:5194')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0)

  const production = process.env.NODE_ENV === 'production'
  const joinCode = process.env.STUDY_JOIN_CODE?.trim() ?? ''
  if (joinCode && joinCode.length < 6) {
    throw new Error('STUDY_JOIN_CODE must be at least 6 characters.')
  }

  return {
    jwtSecret,
    databasePath: process.env.DATABASE_PATH?.trim() || './data/pixel-hills.sqlite',
    port: parsePort(process.env.PORT),
    bcryptRounds: parseRounds(process.env.BCRYPT_ROUNDS),
    // Only a proxy in front of Node may set the client address. Off unless asked for.
    trustProxy: process.env.TRUST_PROXY?.trim() === '1',
    clientOrigins: origins,
    secureCookies: production,
    studyJoinCode: joinCode || (production ? null : undefined),
  }
}

/** Development accounts for `npm run seed`. Real participants register themselves. */
export function readDemoAccounts(): DemoAccount[] {
  const specs: Array<{ prefix: string; role: DemoAccount['role'] }> = [
    { prefix: 'DEMO_TEACHER', role: 'teacher' },
    { prefix: 'DEMO_STUDENT', role: 'student' },
    { prefix: 'DEMO_RESEARCHER', role: 'researcher' },
  ]
  return specs.map(({ prefix, role }) => {
    const password = required(`${prefix}_PASSWORD`)
    if (password.length < 8) {
      throw new Error(`${prefix}_PASSWORD must be at least 8 characters.`)
    }
    return {
      role,
      name: required(`${prefix}_NAME`),
      email: required(`${prefix}_EMAIL`),
      password,
    }
  })
}
