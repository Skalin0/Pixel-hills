import { describe, expect, it } from 'vitest'
import { indicatorColour, litmus, methylOrange, mixHex, phenolphthalein, redCabbage, universalIndicator } from './indicators'

describe('indicator colours', () => {
  it('keeps phenolphthalein colourless in acid and neutral water, pink in alkali', () => {
    expect(phenolphthalein(3).name).toBe('colourless')
    expect(phenolphthalein(7).strength).toBe(0)
    expect(phenolphthalein(8.1).name).toBe('colourless')
    expect(phenolphthalein(8.6).name).toBe('pale-pink')
    expect(phenolphthalein(10.5).name).toBe('pink')
    expect(phenolphthalein(12.5).name).toBe('deep-pink')
    expect(phenolphthalein(12).strength).toBeGreaterThan(phenolphthalein(8.6).strength)
  })

  it('turns methyl orange red below 3.1, orange in its range and yellow above 4.4', () => {
    expect(methylOrange(2).name).toBe('red')
    expect(methylOrange(3.7).name).toBe('orange')
    expect(methylOrange(6).name).toBe('yellow')
    expect(methylOrange(2).hex).not.toBe(methylOrange(6).hex)
  })

  it('turns litmus red in acid, blue in alkali and purple in between', () => {
    expect(litmus(3).name).toBe('red')
    expect(litmus(7).name).toBe('purple')
    expect(litmus(10).name).toBe('blue')
  })

  it('follows the universal indicator chart', () => {
    expect(universalIndicator(1).name).toBe('red')
    expect(universalIndicator(4).name).toBe('orange')
    expect(universalIndicator(7).name).toBe('green')
    expect(universalIndicator(10).name).toBe('blue')
    expect(universalIndicator(13).name).toBe('purple')
  })

  it('runs red cabbage from red through purple and green to yellow', () => {
    expect(redCabbage(1).name).toBe('red')
    expect(redCabbage(6.5).name).toBe('purple')
    expect(redCabbage(8).name).toBe('blue')
    expect(redCabbage(12).name).toBe('green')
    expect(redCabbage(14).name).toBe('yellow')
  })

  it('clamps pH outside 0 to 14 and blends colours', () => {
    expect(indicatorColour('universal', -1).hex).toBe(indicatorColour('universal', 0).hex)
    expect(indicatorColour('universal', 15).hex).toBe(indicatorColour('universal', 14).hex)
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080')
    expect(mixHex('#102030', '#ffffff', 0)).toBe('#102030')
  })
})
