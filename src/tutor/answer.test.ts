import { describe, expect, it } from 'vitest'
import { tutorPage, tutorReply } from './answer'

describe('lab tutor', () => {
  it('reads the page from the address', () => {
    expect(tutorPage('/biology')).toBe('biology')
    expect(tutorPage('/')).toBe('home')
  })

  it('explains a lab idea and asks a follow-up', () => {
    const reply = tutorReply('Why is the heart on the left?', 'biology', 'en')
    expect(reply.toLowerCase()).toContain('heart')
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
})
