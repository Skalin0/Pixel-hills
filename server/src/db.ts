import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'

export type Sqlite = Database.Database

export function openDatabase(filename: string): Sqlite {
  const db = new Database(filename)
  // Enforces the foreign keys declared in the migration files.
  db.pragma('foreign_keys = ON')
  if (filename !== ':memory:') {
    db.pragma('journal_mode = WAL')
  }
  return db
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Expected a database row.')
  }
  // Checked above: this is a plain object from the database driver.
  return value as Record<string, unknown>
}

export function migrate(db: Sqlite): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at INTEGER NOT NULL
    )
  `)

  const applied = new Set(
    db
      .prepare('SELECT id FROM schema_migrations')
      .all()
      .map((row) => {
        const id = asRecord(row).id
        if (typeof id !== 'string') throw new Error('schema_migrations.id is not text.')
        return id
      }),
  )

  const dir = join(dirname(fileURLToPath(import.meta.url)), '../migrations')
  const files = readdirSync(dir)
    .filter((name) => name.endsWith('.sql'))
    .sort()

  const insert = db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)')
  const apply = db.transaction((id: string, sql: string) => {
    db.exec(sql)
    insert.run(id, Date.now())
  })

  for (const file of files) {
    if (applied.has(file)) continue
    apply(file, readFileSync(join(dir, file), 'utf8'))
  }
}
