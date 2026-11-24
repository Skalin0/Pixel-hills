/** Surface gravity and size of the worlds used in the physics labs. Radius and mass are relative to Earth. */

export type WorldId = 'earth' | 'moon' | 'mars'

export interface World {
  id: WorldId
  name: string
  nameRw: string
  /** Surface gravity, m/s². */
  g: number
  radius: number
  mass: number
  colour: string
}

/** Earth's g, used by every lab that turns a mass into a weight. */
export const G_EARTH = 9.81

export const WORLDS: World[] = [
  { id: 'earth', name: 'Earth', nameRw: 'Isi', g: G_EARTH, radius: 1, mass: 1, colour: '#4cddf3' },
  { id: 'moon', name: 'Moon', nameRw: 'Ukwezi', g: 1.62, radius: 0.27, mass: 0.012, colour: '#c5cedb' },
  { id: 'mars', name: 'Mars', nameRw: 'Mars', g: 3.71, radius: 0.53, mass: 0.107, colour: '#fd8572' },
]
