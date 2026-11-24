import { describe, expect, it } from 'vitest'
import { complementStrand, gcFraction, hydrogenBonds } from './dna'
import { changeAt } from './digestion'
import { phenotypeTally, punnett, traitById } from './genetics'
import { HEALTH_QUESTIONS, healthCorrect } from './health'
import { beatFraction, cardiacOutputLitres, cycleSeconds, isSystole } from './heart'
import { fieldDiameterMm, focusBlur, seenAs } from './microscope'

describe('biology lab models', () => {
  it('sets the microscope field and what each slide can show', () => {
    expect(fieldDiameterMm(40)).toBeCloseTo(4.5)
    expect(fieldDiameterMm(400)).toBeCloseTo(0.45)
    expect(seenAs(2, 40)).toBe('hidden')
    expect(seenAs(2, 400)).toBe('speck')
    expect(seenAs(7.5, 400)).toBe('clear')
    expect(seenAs(250, 400)).toBe('fills')
    expect(focusBlur(50)).toBe(0)
    expect(focusBlur(0)).toBeGreaterThan(5)
  })

  it('pairs DNA bases and counts the hydrogen bonds', () => {
    expect(complementStrand('ATGC')).toBe('TACG')
    expect(complementStrand('ATU')).toBeNull()
    expect(hydrogenBonds('ATGC')).toBe(10)
    expect(gcFraction('ATGC')).toBe(0.5)
    expect(gcFraction('AAA')).toBe(0)
    expect(gcFraction('')).toBeNull()
  })

  it('gives a 3:1 ratio from two heterozygous parents', () => {
    const colour = traitById('colour')
    const square = punnett('Yy', 'Yy')
    expect(square.flat().sort()).toEqual(['YY', 'Yy', 'Yy', 'yy'])
    expect(phenotypeTally(square, colour)).toEqual({ dominant: 3, recessive: 1 })
    expect(phenotypeTally(punnett('yy', 'yy'), colour)).toEqual({ dominant: 0, recessive: 4 })
  })

  it('turns a heart rate into litres per minute', () => {
    expect(cycleSeconds(75)).toBeCloseTo(0.8)
    expect(cardiacOutputLitres(75)).toBeCloseTo(5.25)
    expect(isSystole(0.1)).toBe(true)
    expect(isSystole(0.5)).toBe(false)
    expect(beatFraction(0.4, 75)).toBeCloseTo(0.5)
  })

  it('sends each food to the organ that does most of the work', () => {
    expect(changeAt('starch', 'mouth')).toBe('starts')
    expect(changeAt('starch', 'stomach')).toBe('waits')
    expect(changeAt('starch', 'small')).toBe('main')
    expect(changeAt('protein', 'stomach')).toBe('starts')
    expect(changeAt('fat', 'small')).toBe('main')
    expect(changeAt('fat', 'mouth')).toBe('waits')
    expect(changeAt('protein', 'oesophagus')).toBe('pass')
    expect(changeAt('fat', 'large')).toBe('water')
  })

  it('keeps every health answer inside its own choices', () => {
    for (const question of HEALTH_QUESTIONS) {
      expect(question.choices.some((choice) => choice.id === question.answer)).toBe(true)
      expect(healthCorrect(question, question.answer)).toBe(true)
    }
  })
})
