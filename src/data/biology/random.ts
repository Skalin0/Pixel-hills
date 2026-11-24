/** Small seeded generator (mulberry32). The same seed always gives the same numbers, so labs and tests agree. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Mixes integers into one 32-bit seed, for things such as "the cells in tile (x, y) of slide 3". */
export function hashSeed(...parts: number[]): number {
  let h = 0x811c9dc5
  for (const part of parts) {
    h ^= part | 0
    h = Math.imul(h, 0x01000193)
    h ^= h >>> 13
  }
  return h >>> 0
}

export function randomBetween(random: () => number, min: number, max: number): number {
  return min + (max - min) * random()
}

export function randomInt(random: () => number, min: number, max: number): number {
  return Math.floor(min + (max - min + 1) * random())
}
