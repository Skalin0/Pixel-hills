import { describe, expect, it } from 'vitest'
import {
  CELL_KINDS,
  CELL_PARTS,
  CELL_SIZE_UM,
  COMPARE,
  NEW_QUIZ,
  PARTS,
  QUESTIONS,
  answerQuiz,
  hasPart,
  isRight,
  nextQuestion,
  partJob,
  questionsFor,
} from './organelles'

describe('cell parts', () => {
  it('gives plant cells a wall, chloroplasts and a big vacuole, but not animal cells', () => {
    for (const part of ['cellWall', 'chloroplasts', 'vacuole'] as const) {
      expect(hasPart('plant', part)).toBe(true)
      expect(hasPart('animal', part)).toBe(false)
    }
    expect(hasPart('animal', 'centrioles')).toBe(true)
    expect(hasPart('animal', 'lysosomes')).toBe(true)
    expect(hasPart('plant', 'centrioles')).toBe(false)
  })

  it('keeps a bacterium free of a nucleus and membrane-bound organelles', () => {
    for (const part of ['nucleus', 'nucleolus', 'mitochondria', 'roughER', 'smoothER', 'golgi', 'chloroplasts'] as const) {
      expect(hasPart('bacterium', part)).toBe(false)
    }
    for (const part of ['circularDNA', 'plasmids', 'flagellum', 'ribosomes', 'cellWall', 'membrane', 'cytoplasm'] as const) {
      expect(hasPart('bacterium', part)).toBe(true)
    }
  })

  it('has both languages for every part', () => {
    for (const part of Object.values(PARTS)) {
      for (const text of [part.name, part.job, part.analogy]) {
        expect(text.en.length).toBeGreaterThan(3)
        expect(text.rw.length).toBeGreaterThan(3)
      }
      expect(part.job.rw).not.toBe(part.job.en)
      expect(part.analogy.rw).not.toBe(part.analogy.en)
    }
  })

  it('explains a bacterial wall differently from a plant wall', () => {
    expect(partJob('cellWall', 'plant').en).toContain('cellulose')
    expect(partJob('cellWall', 'bacterium').en).toContain('not made of cellulose')
  })

  it('uses textbook sizes, with bacteria far smaller than eukaryotic cells', () => {
    expect(CELL_SIZE_UM.animal).toEqual([10, 30])
    expect(CELL_SIZE_UM.plant).toEqual([10, 100])
    expect(CELL_SIZE_UM.bacterium).toEqual([1, 5])
    expect(CELL_SIZE_UM.bacterium[1]).toBeLessThan(CELL_SIZE_UM.animal[0])
  })
})

describe('comparison table', () => {
  it('agrees with the parts drawn for each cell', () => {
    for (const row of COMPARE) {
      if (!row.part) continue
      for (const kind of CELL_KINDS) {
        const mark = row.cells[kind].mark
        if (mark === 'yes') expect(hasPart(kind, row.part), `${row.label.en} in ${kind}`).toBe(true)
        if (mark === 'no') expect(hasPart(kind, row.part), `${row.label.en} in ${kind}`).toBe(false)
      }
    }
  })
})

describe('find-it quiz', () => {
  it('only asks for parts that the chosen cell has', () => {
    for (const question of QUESTIONS) {
      expect(CELL_PARTS[question.kind]).toContain(question.answer)
      for (const extra of question.alsoRight ?? []) expect(CELL_PARTS[question.kind]).toContain(extra)
    }
    for (const kind of CELL_KINDS) expect(questionsFor(kind).length).toBeGreaterThanOrEqual(5)
  })

  it('asks where photosynthesis happens on the plant cell', () => {
    const photo = questionsFor('plant').find((question) => question.answer === 'chloroplasts')
    expect(photo?.prompt.en).toContain('photosynthesis')
  })

  it('scores only first-try answers', () => {
    const [first, second] = questionsFor('animal')
    let state = answerQuiz(NEW_QUIZ, first, first.answer)
    expect(state).toMatchObject({ score: 1, solved: true })
    state = nextQuestion(state)
    state = answerQuiz(state, second, 'golgi')
    expect(state).toMatchObject({ score: 1, misses: 1, solved: false })
    state = answerQuiz(state, second, second.answer)
    expect(state).toMatchObject({ score: 1, solved: true, index: 1 })
    expect(answerQuiz(state, second, 'golgi')).toBe(state)
  })

  it('accepts the rough ER for proteins because it is covered in ribosomes', () => {
    const protein = questionsFor('animal').find((question) => question.answer === 'ribosomes')
    expect(protein && isRight(protein, 'roughER')).toBe(true)
    expect(protein && isRight(protein, 'golgi')).toBe(false)
  })
})
