import { readdir, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const databaseUrl = process.env.DATABASE_URL?.trim() ?? ''

if (process.env.VITEST && databaseUrl !== '') {
  throw new Error('Account tests must not use DATABASE_URL.')
}

let pool: pg.Pool | undefined
let local: Promise<LocalDb> | undefined

interface LocalDb {
  query<T>(text: string, params?: unknown[]): Promise<{ rows: T[] }>
  exec(text: string): Promise<unknown>
}

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  if (databaseUrl !== '') {
    pool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 })
    return (await pool.query(text, params)).rows as T[]
  }
  local ??= startLocal().catch((error: unknown) => {
    local = undefined
    throw error
  })
  return (await (await local).query<T>(text, params)).rows
}

function migrationsDir(): string {
  return join(dirname(fileURLToPath(import.meta.url)), '../../migrations')
}

async function startLocal(): Promise<LocalDb> {
  const { PGlite } = await import('@electric-sql/pglite')
  const db = new PGlite()
  const dir = migrationsDir()
  const files = (await readdir(dir).catch(() => [])).filter((file) => file.endsWith('.sql')).sort()
  for (const file of files) {
    await db.exec(await readFile(join(dir, file), 'utf8'))
  }
  return db
}

/** Empties the local account tables. Tests use this between cases. */
export async function clearHostedData(): Promise<void> {
  await sql('delete from auth_attempts')
  await sql('delete from enrollments')
  await sql('delete from sessions')
  await sql('delete from courses')
  await sql('delete from users')
}
