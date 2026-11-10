// Study plans grouped by difficulty level, so learners can pick basics or
// dive into more complex topics across subjects.

export type Level = 'basics' | 'intermediate' | 'advanced'

export type PlanSubject = 'Chemistry' | 'Biology' | 'Physics' | 'Geography'

export interface LevelInfo {
  id: Level
  name: string
  tagline: string
  description: string
}

export interface Track {
  level: Level
  subject: PlanSubject
  title: string
  description: string
  duration: string
  topics: string[]
  outcome: string
  to: string
}

export const levels: LevelInfo[] = [
  {
    id: 'basics',
    name: 'Foundations',
    tagline: 'Start from zero',
    description:
      'Brand new to the subject? These plans build core intuition with plain language and hands-on models \u2014 no prior knowledge needed.',
  },
  {
    id: 'intermediate',
    name: 'Intermediate',
    tagline: 'Go deeper',
    description:
      'Comfortable with the basics? Connect ideas, work through mechanisms, and start solving real problems.',
  },
  {
    id: 'advanced',
    name: 'Advanced & Complex',
    tagline: 'Master the hard topics',
    description:
      'For learners ready for depth: quantitative models, edge cases, and the complex topics that appear in exams and the real world.',
  },
]

export const tracks: Track[] = [
  // ---- Basics ----
  {
    level: 'basics',
    subject: 'Chemistry',
    title: 'Meet the Elements',
    description: 'Get comfortable with atoms, the periodic table, and why elements behave the way they do.',
    duration: '~4 hours',
    topics: ['What an atom is', 'Reading the periodic table', 'Electron shells', 'Metals vs nonmetals'],
    outcome: 'Confidently read any element tile and explain its group.',
    to: '/chemistry',
  },
  {
    level: 'basics',
    subject: 'Biology',
    title: 'Your Body, Simplified',
    description: 'A friendly tour of the major body systems and what each organ actually does.',
    duration: '~3 hours',
    topics: ['Body systems overview', 'The heart & lungs', 'Digestion basics', 'The nervous system'],
    outcome: 'Name the main organs and describe their jobs.',
    to: '/biology',
  },
  {
    level: 'basics',
    subject: 'Physics',
    title: 'How Things Move',
    description: 'Speed, forces, and gravity explained through simple, playable simulations.',
    duration: '~3 hours',
    topics: ['Speed & velocity', 'Forces & gravity', 'Projectile motion', 'Reading motion graphs'],
    outcome: 'Predict how a thrown object will move.',
    to: '/physics',
  },
  {
    level: 'basics',
    subject: 'Geography',
    title: 'Rwanda at a Glance',
    description: 'Learn Rwanda’s provinces, districts, and sectors, and how land, water, and livelihoods fit together.',
    duration: '~2 hours',
    topics: ['The 5 provinces', 'Districts and sectors', 'Relief, climate, and rivers', 'What people grow and do'],
    outcome: 'Locate every province and explain one fact about its districts.',
    to: '/geography',
  },

  // ---- Intermediate ----
  {
    level: 'intermediate',
    subject: 'Chemistry',
    title: 'Bonds & Reactions',
    description: 'Understand how atoms bond and combine, and predict the products of common reactions.',
    duration: '~6 hours',
    topics: ['Ionic vs covalent bonds', 'Electron transfer', 'Balancing equations', 'Reaction energy'],
    outcome: 'Balance equations and explain why reactions happen.',
    to: '/chemistry',
  },
  {
    level: 'intermediate',
    subject: 'Biology',
    title: 'Systems in Motion',
    description: 'Follow how organ systems work together \u2014 circulation, respiration, and the gut-brain link.',
    duration: '~5 hours',
    topics: ['Cardiac cycle', 'Gas exchange', 'Inter-system dependencies', 'Nutrition & organs'],
    outcome: 'Trace a full cardiovascular and respiratory cycle.',
    to: '/biology',
  },
  {
    level: 'intermediate',
    subject: 'Physics',
    title: 'Energy & Circuits',
    description: 'Work, energy, and electric circuits, with sliders you can tune to see the effect.',
    duration: '~5 hours',
    topics: ['Kinetic & potential energy', 'Conservation laws', 'Current & voltage', 'Simple circuits'],
    outcome: 'Apply energy conservation to solve problems.',
    to: '/physics',
  },

  // ---- Advanced ----
  {
    level: 'advanced',
    subject: 'Chemistry',
    title: 'Reaction Mechanisms & Stoichiometry',
    description: 'The complex side of chemistry: multi-step mechanisms, limiting reagents, and thermodynamics.',
    duration: '~10 hours',
    topics: ['Reaction rates & kinetics', 'Limiting reagents', 'Equilibrium', 'Enthalpy & entropy'],
    outcome: 'Solve multi-step stoichiometry and equilibrium problems.',
    to: '/chemistry',
  },
  {
    level: 'advanced',
    subject: 'Biology',
    title: 'Physiology in Depth',
    description: 'Detailed physiology and pathology, including how toxins and disease disrupt whole systems.',
    duration: '~9 hours',
    topics: ['Cellular respiration', 'Homeostasis & feedback', 'Toxicology (e.g. CO poisoning)', 'Disease pathways'],
    outcome: 'Explain how a disruption cascades across organ systems.',
    to: '/biology',
  },
  {
    level: 'advanced',
    subject: 'Physics',
    title: 'Mechanics & Modeling',
    description: 'Quantitative kinematics and dynamics: vectors, projectile math, and building your own models.',
    duration: '~10 hours',
    topics: ['Vector decomposition', 'Projectile equations', 'Drag & air resistance', 'Numerical modeling'],
    outcome: 'Derive and compute full projectile trajectories.',
    to: '/physics',
  },
]
