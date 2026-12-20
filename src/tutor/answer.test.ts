import { describe, expect, it } from 'vitest'
import { tutorAnswer, tutorPage, tutorReply } from './answer'
import type { FetchLike } from './lookup'

function json(body: unknown) {
  return { ok: true, json: async () => body }
}

describe('lab tutor', () => {
  it('reads the page from the address', () => {
    expect(tutorPage('/biology')).toBe('biology')
    expect(tutorPage('/')).toBe('home')
  })

  it('explains a lab idea and asks a follow-up', () => {
    const reply = tutorReply('Why is the heart on the left?', 'biology', 'en')
    expect(reply.toLowerCase()).toContain('heart')
    expect(reply.toLowerCase()).toContain('left')
    expect(reply).toContain('?')
  })

  it('answers a chemistry question from the element notes', () => {
    const reply = tutorReply('How many outer electrons does sodium have?', 'chemistry', 'en')
    expect(reply).toContain('outer shell has 1')
    expect(reply).toContain('?')
  })

  it('does not give a test answer', () => {
    const reply = tutorReply('What is the correct choice?', 'chemistry', 'en')
    expect(reply.toLowerCase()).not.toContain('correctindex')
    expect(reply).toContain('will not give a test answer')
  })

  it('answers in Kinyarwanda when that language is on', () => {
    const reply = tutorReply('Sobanura umutima', 'biology', 'rw')
    expect(reply).toContain('Umutima')
  })

  it('stays on the open subject', async () => {
    let called = false
    const fetchImpl: FetchLike = async () => {
      called = true
      return json({})
    }
    const reply = await tutorAnswer('What is sodium?', 'biology', 'en', fetchImpl)
    expect(called).toBe(false)
    expect(reply.toLowerCase()).toContain('chemistry')
    expect(reply).toContain('?')
  })

  it('does not send a question the lab notes miss to an outside reference', async () => {
    let called = false
    const fetchImpl: FetchLike = async () => {
      called = true
      return json({})
    }
    const reply = await tutorAnswer('What is osmosis?', 'biology', 'en', fetchImpl)
    expect(called).toBe(false)
    expect(reply.toLowerCase()).toContain('biology')
    expect(reply.toLowerCase()).not.toContain('membrane')
  })

  it('does not look up a missed chemistry question', async () => {
    let called = false
    const fetchImpl: FetchLike = async () => {
      called = true
      return json({})
    }
    const reply = await tutorAnswer('Why does ice float?', 'chemistry', 'en', fetchImpl)
    expect(called).toBe(false)
    expect(reply.toLowerCase()).toContain('chemistry')
    expect(reply.toLowerCase()).not.toContain('public article')
  })

  it('does not look up a named chemistry term the notes miss', async () => {
    let called = false
    const fetchImpl: FetchLike = async () => {
      called = true
      return json({})
    }
    const reply = await tutorAnswer('What is electronegativity?', 'chemistry', 'en', fetchImpl)
    expect(called).toBe(false)
    expect(reply.toLowerCase()).not.toContain('public article')
  })

  it('refuses a question from outside the open subject', async () => {
    let called = false
    const fetchImpl: FetchLike = async () => {
      called = true
      return json({})
    }
    const reply = await tutorAnswer('Who won the world cup?', 'biology', 'en', fetchImpl)
    expect(called).toBe(false)
    expect(reply.toLowerCase()).toContain('biology')
    expect(reply.toLowerCase()).not.toContain('fifa')
  })
})
