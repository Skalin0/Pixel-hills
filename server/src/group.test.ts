import { describe, expect, it } from 'vitest'
import { assignGroup } from './study.ts'

describe('study group assignment', () => {
  it('puts the next student in the smaller arm', () => {
    expect(assignGroup({ mode: 'random', manualGroup: null, labCount: 2, controlCount: 4, tieBreak: 1 })).toEqual({
      group: 'lab',
      method: 'random',
    })
    expect(assignGroup({ mode: 'random', manualGroup: null, labCount: 5, controlCount: 4, tieBreak: 0 })).toEqual({
      group: 'control',
      method: 'random',
    })
  })

  it('uses the coin flip only when the arms are equal', () => {
    const input = { mode: 'random' as const, manualGroup: null, labCount: 3, controlCount: 3 }
    expect(assignGroup({ ...input, tieBreak: 0 }).group).toBe('lab')
    expect(assignGroup({ ...input, tieBreak: 1 }).group).toBe('control')
  })

  it('assigns a whole class to the chosen group', () => {
    expect(assignGroup({ mode: 'manual', manualGroup: 'control', labCount: 0, controlCount: 9, tieBreak: 0 })).toEqual({
      group: 'control',
      method: 'manual',
    })
    expect(() =>
      assignGroup({ mode: 'manual', manualGroup: null, labCount: 0, controlCount: 0, tieBreak: 0 }),
    ).toThrow(/no group/i)
  })
})
