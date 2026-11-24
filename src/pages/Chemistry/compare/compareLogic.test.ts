import { describe, expect, it } from 'vitest'
import { elementInfo, infoBySymbol } from '../../../data/chemistry/elementInfo'
import {
  NO_DATA_COLOUR,
  celsiusText,
  extremes,
  heatColour,
  kelvinToCelsius,
  legendTicks,
  numericValue,
  placeFromGrid,
  rampColour,
  romanGroup,
  scaleFor,
  scalePosition,
  searchElements,
  signed,
  textOn,
  togglePick,
} from './compareLogic'

describe('temperatures', () => {
  it('converts kelvin to degrees Celsius', () => {
    expect(kelvinToCelsius(273.15)).toBeCloseTo(0)
    expect(kelvinToCelsius(373.15)).toBeCloseTo(100)
    expect(kelvinToCelsius(0)).toBeCloseTo(-273.15)
  })

  it('keeps no more precision than the kelvin value', () => {
    expect(celsiusText(453.65)).toBe('180.5')
    expect(celsiusText(1811)).toBe('1538')
    expect(celsiusText(234.32)).toBe('−38.8')
    expect(celsiusText(273.15)).toBe('0.0')
    expect(celsiusText(273)).toBe('0')
  })
})

describe('place in the table', () => {
  it('reads group and period from the grid', () => {
    expect(placeFromGrid(1, 3)).toEqual({ group: 1, period: 3, fBlock: false })
    expect(placeFromGrid(17, 2)).toEqual({ group: 17, period: 2, fBlock: false })
  })

  it('puts the lanthanoid and actinoid rows in periods 6 and 7 without a group', () => {
    expect(placeFromGrid(4, 9)).toEqual({ group: null, period: 6, fBlock: true })
    expect(placeFromGrid(7, 10)).toEqual({ group: null, period: 7, fBlock: true })
  })

  it('matches the real periods of known elements', () => {
    const check = (symbol: string, group: number | null, period: number) => {
      const info = infoBySymbol[symbol]
      const place = placeFromGrid(info.column, info.row)
      expect(place.group).toBe(group)
      expect(place.period).toBe(period)
    }
    check('Na', 1, 3)
    check('Fe', 8, 4)
    check('Cl', 17, 3)
    check('U', null, 7)
    check('Ce', null, 6)
    check('Og', 18, 7)
  })

  it('gives the older Roman group numbers for main groups only', () => {
    expect(romanGroup(1)).toBe('I')
    expect(romanGroup(2)).toBe('II')
    expect(romanGroup(13)).toBe('III')
    expect(romanGroup(17)).toBe('VII')
    expect(romanGroup(18)).toBe('VIII')
    expect(romanGroup(8)).toBeNull()
    expect(romanGroup(null)).toBeNull()
  })
})

describe('missing values', () => {
  it('reports no data as null, never 0', () => {
    expect(numericValue(infoBySymbol.He, 'electronegativity')).toBeNull()
    expect(numericValue(infoBySymbol.Rf, 'density')).toBeNull()
    expect(numericValue(infoBySymbol.Na, 'electronegativity')).toBe(0.93)
  })

  it('reads a bracketed mass as a mass number', () => {
    expect(numericValue(infoBySymbol.Tc, 'mass')).toBe(98)
    expect(numericValue(infoBySymbol.Na, 'mass')).toBe(22.99)
  })

  it('uses corrected masses for tin and promethium', () => {
    expect(infoBySymbol.Sn.mass).toBe(118.71)
    expect(infoBySymbol.Pm.mass).toBe('(145)')
    expect(infoBySymbol.F.name).toBe('Fluorine')
  })

  it('builds a scale from the values that exist', () => {
    expect(scaleFor([null, null])).toBeNull()
    expect(scaleFor([2, null, 5])).toEqual({ min: 2, max: 5, log: false })
    expect(scaleFor([2, null, 5], { fromZero: true })).toEqual({ min: 0, max: 5, log: false })
  })

  it('colours missing values grey', () => {
    const scale = scaleFor([1, 2])
    expect(heatColour(null, scale)).toBe(NO_DATA_COLOUR)
    expect(heatColour(1, null)).toBe(NO_DATA_COLOUR)
    expect(heatColour(1, scale)).not.toBe(NO_DATA_COLOUR)
  })
})

describe('scales and colours', () => {
  it('places values on a linear scale', () => {
    const scale = { min: 0, max: 10, log: false }
    expect(scalePosition(scale, 5)).toBe(0.5)
    expect(scalePosition(scale, 20)).toBe(1)
    expect(scalePosition(scale, -3)).toBe(0)
    expect(scalePosition({ min: 4, max: 4, log: false }, 4)).toBe(1)
  })

  it('places values on a log scale', () => {
    const scale = { min: 0.001, max: 10, log: true }
    expect(scalePosition(scale, 0.01)).toBeCloseTo(0.25)
    expect(scalePosition(scale, 1)).toBeCloseTo(0.75)
  })

  it('runs the colour ramp from dark to bright', () => {
    expect(rampColour(0)).toBe('#3e2a7a')
    expect(rampColour(1)).toBe('#fde725')
    expect(rampColour(-1)).toBe(rampColour(0))
    expect(textOn(rampColour(1))).toBe('#101318')
    expect(textOn(rampColour(0))).toBe('#ffffff')
  })

  it('spaces legend ticks evenly', () => {
    expect(legendTicks({ min: 0, max: 100, log: false }, 3)).toEqual([0, 50, 100])
    const log = legendTicks({ min: 0.01, max: 100, log: true }, 3)
    expect(log[0]).toBeCloseTo(0.01)
    expect(log[1]).toBeCloseTo(1)
    expect(log[2]).toBeCloseTo(100)
  })

  it('finds the extremes of a property', () => {
    const found = extremes(elementInfo, 'electronegativity')
    expect(found?.highest.symbol).toBe('F')
    const radius = extremes(elementInfo, 'atomicRadiusPm')
    expect(radius?.lowest.symbol).toBe('H')
  })
})

describe('picking elements', () => {
  it('finds elements by symbol, English name, number or Kinyarwanda name', () => {
    expect(searchElements('na', elementInfo)[0].symbol).toBe('Na')
    expect(searchElements('pot', elementInfo)[0].symbol).toBe('K')
    expect(searchElements('Zahabu', elementInfo)[0].symbol).toBe('Au')
    expect(searchElements('26', elementInfo)[0].symbol).toBe('Fe')
    expect(searchElements('umuringa', elementInfo)[0].symbol).toBe('Cu')
    expect(searchElements('', elementInfo)).toEqual([])
    expect(searchElements('qq', elementInfo)).toEqual([])
  })

  it('adds, removes and stops at four', () => {
    expect(togglePick([3, 11], 19)).toEqual({ kind: 'added', next: [3, 11, 19] })
    expect(togglePick([3, 11, 19], 11)).toEqual({ kind: 'removed', next: [3, 19] })
    expect(togglePick([1, 2, 3, 4], 5)).toEqual({ kind: 'full', next: [1, 2, 3, 4] })
  })

  it('writes oxidation states with a sign', () => {
    expect(signed(2)).toBe('+2')
    expect(signed(-4)).toBe('−4')
    expect(signed(0)).toBe('0')
  })
})
