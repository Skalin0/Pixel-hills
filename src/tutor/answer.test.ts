import { describe, expect, it } from 'vitest'
import { tutorAnswer, tutorPage, tutorReply } from './answer'
import type { FetchLike } from './lookup'

function json(body: unknown) {
  return { ok: true, json: async () => body }
}

const osmosis: FetchLike = async (url) => {
  if (url.includes('action=query')) {
    return json({ query: { search: [{ title: 'Osmosis' }] } })
  }
  return json({
    type: 'standard',
    title: 'Osmosis',
    description: 'movement of water through a membrane',
    extract:
      'Osmosis is the movement of water across a selectively permeable cell membrane from a dilute solution toward a more concentrated solution.',
  })
}

const football: FetchLike = async (url) => {
  if (url.includes('action=query')) {
    return json({ query: { search: [{ title: 'FIFA World Cup' }] } })
  }
  return json({
    type: 'standard',
    title: 'FIFA World Cup',
    description: 'association football competition',
    extract:
      'The FIFA World Cup is an international association football competition contested by the senior men national teams of the members of FIFA.',
  })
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

  it('looks up a biology question the lab notes do not cover', async () => {
    const reply = await tutorAnswer('What is osmosis?', 'biology', 'en', osmosis)
    expect(reply.toLowerCase()).toContain('membrane')
    expect(reply).toContain('Osmosis')
    expect(reply).toContain('?')
  })

  it('uses the sentence that answers the question', async () => {
    const fetchImpl: FetchLike = async (url) => {
      const address = decodeURIComponent(url)
      if (address.includes('action=query')) {
        return json({
          query: {
            search: [
              {
                title: 'Phases of ice',
                snippet:
                  'causes atoms to become closer in the liquid phase. Because of this, ice Ih floats on water, which is highly unusual when compared to other materials.',
              },
              { title: 'Ice cream', snippet: 'such as ice cream floats, sundaes, milkshakes, and ice cream cakes' },
              {
                title: 'Ice',
                snippet:
                  'pressure of expanding water when it freezes. Because ice is less dense than liquid water, it floats, and this prevents bottom-up freezing of the bodies',
              },
            ],
          },
        })
      }
      if (address.endsWith('/Ice')) {
        return json({
          type: 'standard',
          title: 'Ice',
          description: 'Frozen water',
          extract: 'Ice is water that is frozen into a solid state, typically forming at or below 0 °C. It occurs naturally on Earth.',
        })
      }
      return json({
        type: 'standard',
        title: 'Other',
        description: 'chemistry topic',
        extract: 'This article discusses molecules, atoms, and chemical reactions in water at different temperatures.',
      })
    }
    const reply = await tutorAnswer('Why does ice float?', 'chemistry', 'en', fetchImpl)
    expect(reply.toLowerCase()).toContain('less dense')
    expect(reply.toLowerCase()).not.toContain('ice cream')
    expect(reply.toLowerCase()).not.toContain('highly unusual')
  })

  it('prefers the article that is named for the thing being asked about', async () => {
    const fetchImpl: FetchLike = async (url) => {
      const address = decodeURIComponent(url)
      if (address.includes('intitle:')) {
        return json({ query: { search: [{ title: 'Electronegativity', snippet: 'Electronegativity describes how strongly an atom attracts shared electrons in a bond.' }] } })
      }
      if (address.includes('action=query')) {
        return json({
          query: {
            search: [
              {
                title: 'Yield (chemistry)',
                snippet: 'In chemistry, electronegativity is mentioned when a reaction yield depends on how atoms pull on shared electrons.',
              },
            ],
          },
        })
      }
      if (address.includes('Electronegativity')) {
        return json({
          type: 'standard',
          title: 'Electronegativity',
          description: 'tendency of an atom to attract electrons',
          extract:
            'Electronegativity is the tendency of an atom to attract shared electrons in a chemical bond. Fluorine is the most electronegative element.',
        })
      }
      return json({
        type: 'standard',
        title: 'Yield (chemistry)',
        description: 'amount of product in a reaction',
        extract: 'Yield is the amount of product formed in a chemical reaction, often counted per mole of reactant consumed.',
      })
    }
    const reply = await tutorAnswer('What is electronegativity?', 'chemistry', 'en', fetchImpl)
    expect(reply.toLowerCase()).toContain('shared electrons')
    expect(reply).toContain('Electronegativity')
    expect(reply.toLowerCase()).not.toContain('yield is the amount')
  })

  it('picks the reference that actually discusses the question', async () => {
    const fetchImpl: FetchLike = async (url) => {
      if (url.includes('action=query')) {
        return json({
          query: {
            search: [
              { title: 'Phases of ice', snippet: 'Different crystalline phases of ice have been observed' },
              { title: 'Properties of water', snippet: 'Ice floats because solid water is less dense than liquid water' },
            ],
          },
        })
      }
      if (decodeURIComponent(url).includes('Phases of ice')) {
        return json({
          type: 'standard',
          title: 'Phases of ice',
          description: 'solid phases of water',
          extract: 'Twenty crystalline phases of ice have been observed when water molecules are put under high pressure.',
        })
      }
      return json({
        type: 'standard',
        title: 'Properties of water',
        description: 'chemical and physical properties of water',
        extract: 'Ice floats on liquid water because the solid is less dense. Water molecules lock into an open pattern as the liquid freezes.',
      })
    }
    const reply = await tutorAnswer('Why does ice float?', 'chemistry', 'en', fetchImpl)
    expect(reply.toLowerCase()).toContain('less dense')
    expect(reply.toLowerCase()).not.toContain('crystalline phases')
  })

  it('refuses a question from outside the open subject', async () => {
    const reply = await tutorAnswer('Who won the world cup?', 'biology', 'en', football)
    expect(reply.toLowerCase()).toContain('biology')
    expect(reply.toLowerCase()).not.toContain('fifa')
  })
})