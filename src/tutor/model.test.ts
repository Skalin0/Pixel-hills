import { describe, expect, it } from 'vitest'
import type { FetchLike } from './lookup'
import { composeTutorReply, type TutorModel } from './model'

const quiet: FetchLike = async () => ({ ok: false, json: async () => ({}) })

function answering(text: string, calls: { n: number; system: string; user: string }): TutorModel {
  return {
    async answer(system, user) {
      calls.n += 1
      calls.system = system
      calls.user = user
      return { decision: 'answer', text }
    },
  }
}

describe('tutor model boundaries', () => {
  it('refuses a quiz request without calling the model', async () => {
    const calls = { n: 0, system: '', user: '' }
    const result = await composeTutorReply('Which option is correct, choice b?', 'chemistry', 'en', answering('B', calls), quiet)
    expect(calls.n).toBe(0)
    expect(result.source).toBe('refused')
    expect(result.reply).toContain('will not give a test answer')
  })

  it('does not answer a different subject', async () => {
    const calls = { n: 0, system: '', user: '' }
    const result = await composeTutorReply('What is sodium?', 'biology', 'en', answering('Sodium is an element.', calls), quiet)
    expect(calls.n).toBe(0)
    expect(result.reply.toLowerCase()).toContain('chemistry')
    expect(result.reply).toContain('?')
  })

  it('keeps the home page on the subject chooser', async () => {
    const calls = { n: 0, system: '', user: '' }
    const result = await composeTutorReply('What is sodium?', 'home', 'en', answering('Sodium.', calls), quiet)
    expect(calls.n).toBe(0)
    expect(result.reply.toLowerCase()).toContain('which lab')
  })

  it('uses a model explanation that stays on the subject', async () => {
    const calls = { n: 0, system: '', user: '' }
    const result = await composeTutorReply(
      'Why does ice float?',
      'chemistry',
      'en',
      answering(
        'Ice floats because solid water is less dense than liquid water. The molecules lock into an open pattern as the liquid freezes.',
        calls,
      ),
      quiet,
    )
    expect(calls.n).toBe(1)
    expect(calls.system).toContain('chemistry only')
    expect(calls.system).toContain('Do not name a correct option')
    expect(result.source).toBe('model')
    expect(result.reply.toLowerCase()).toContain('less dense')
    expect(result.reply).toContain('?')
  })

  it('drops a model reply that names the correct option', async () => {
    const calls = { n: 0, system: '', user: '' }
    const result = await composeTutorReply(
      'Why is the heart on the left?',
      'biology',
      'en',
      answering('The correct option is B. The heart is a pump.', calls),
      quiet,
    )
    expect(calls.n).toBe(1)
    expect(result.source).toBe('refused')
    expect(result.reply).toContain('will not give a test answer')
    expect(result.reply).not.toContain('option is B')
  })

  it('drops an off-topic model reply and uses the lab refusal', async () => {
    const football: FetchLike = async (url) => {
      if (url.includes('action=query')) return { ok: true, json: async () => ({ query: { search: [{ title: 'FIFA World Cup' }] } }) }
      return {
        ok: true,
        json: async () => ({
          type: 'standard',
          title: 'FIFA World Cup',
          description: 'association football competition',
          extract: 'The FIFA World Cup is an international association football competition.',
        }),
      }
    }
    const result = await composeTutorReply(
      'Who won the world cup?',
      'biology',
      'en',
      answering('Brazil won the world cup in football.', { n: 0, system: '', user: '' }),
      football,
    )
    expect(result.source).toBe('notes')
    expect(result.reply.toLowerCase()).toContain('biology')
    expect(result.reply.toLowerCase()).not.toContain('fifa')
    expect(result.reply.toLowerCase()).not.toContain('brazil')
  })

  it('passes the earlier turn through for a follow-up', async () => {
    const calls = { n: 0, system: '', user: '' }
    await composeTutorReply(
      'What does that do to the lungs?',
      'biology',
      'en',
      answering(
        'Faster blood flow brings more carbon dioxide to the lungs, so breathing deepens. The lungs then return oxygen to the blood.',
        calls,
      ),
      quiet,
      { student: 'Why does the heart beat faster in exercise?', tutor: 'The heart pumps faster so the muscles receive more blood.' },
    )
    expect(calls.user).toContain('heart beat faster')
    expect(calls.user).toContain('lungs')
  })

  it('falls back to the lab notes when no model is configured', async () => {
    const result = await composeTutorReply('Why is the heart on the left?', 'biology', 'en', null, quiet)
    expect(result.source).toBe('notes')
    expect(result.reply.toLowerCase()).toContain('left')
  })
})
