import type { Subject } from '../../shared/domain.ts'

export interface DemoCourse {
  title: string
  description: string
  subject: Subject
  lessons: string[]
}

// The same starter courses the lab used to keep in the browser.
export const DEMO_COURSES: DemoCourse[] = [
  {
    title: 'Foundations of Chemistry',
    description:
      'Meet the elements, learn to read the periodic table, and understand how atoms bond and react.',
    subject: 'Chemistry',
    lessons: ['The periodic table', 'Atomic structure', 'Ionic vs covalent bonds', 'Everyday reactions'],
  },
  {
    title: 'Human Body Basics',
    description:
      'Tour the human body layer by layer and discover what each major organ does to keep you alive.',
    subject: 'Biology',
    lessons: ['Body systems overview', 'The heart & circulation', 'Lungs & breathing', 'Nutrition for organs'],
  },
  {
    title: 'Motion & Forces',
    description:
      'Explore how objects move. Experiment with projectile motion, speed, angle and gravity.',
    subject: 'Physics',
    lessons: ['Speed & velocity', 'Projectile motion', 'Gravity', 'Putting it together'],
  },
]
