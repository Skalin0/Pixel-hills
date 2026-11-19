import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Tests need some answer key so scoring can run. A real key, when present, is
// left untouched. A missing key gets a stand-in that is not the study key.
const dir = join(dirname(fileURLToPath(import.meta.url)), '../../content/questions')
const keyPath = join(dir, 'answer-key.json')

if (!existsSync(keyPath)) {
  const key: Record<string, { correctIndex: number }> = {}
  for (const name of readdirSync(dir)) {
    if (!name.endsWith('.json') || name === 'answer-key.json') continue
    const file = JSON.parse(readFileSync(join(dir, name), 'utf8')) as {
      questions?: Array<{ id?: string }>
    }
    for (const question of file.questions ?? []) {
      if (question.id) key[question.id] = { correctIndex: 0 }
    }
  }
  writeFileSync(keyPath, `${JSON.stringify(key, null, 2)}\n`)
}
