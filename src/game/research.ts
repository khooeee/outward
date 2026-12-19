import { record, stage, type Game } from './state.ts'

export const techIds = [
  'chamber', 'engineer', 'fuel', 'tanks', 'alloy', 'staging', 'guidance', 'vacuum',
  'fairing', 'scheduling', 'cluster', 'heavy', 'reuse', 'workshop', 'depot', 'lander',
] as const
export type Tech = (typeof techIds)[number]

type Project = {
  title: string
  effect: string
  funds: number
  knowledge: number
  royalty: number
  available: (game: Game) => boolean
}

export const projects = {
  chamber: {
    title: 'Reinforced chamber', effect: 'Withstand higher pressure. +30 kN thrust.',
    funds: 0, knowledge: 30, royalty: 10, available: g => g.tests >= 3,
  },
  engineer: {
    title: 'Hire an engineer', effect: 'Run one automatic test every 2 seconds.',
    funds: 2_000, knowledge: 60, royalty: 35, available: g => g.tests >= 3,
  },
  fuel: {
    title: 'Liquid propellant', effect: 'Switch to liquid fuel. +50 kN thrust.',
    funds: 2_000, knowledge: 120, royalty: 20, available: g => g.projects.includes('chamber'),
  },
  tanks: {
    title: 'Extended tanks', effect: 'Carry more fuel. +32 km altitude.',
    funds: 4_000, knowledge: 120, royalty: 40, available: g => g.flights > 0,
  },
  alloy: {
    title: 'Alloy airframe', effect: 'Shed dead weight. +34 km altitude.',
    funds: 3_000, knowledge: 90, royalty: 30, available: g => g.flights > 0,
  },
  staging: {
    title: 'Stage separation', effect: 'Drop empty tanks. +3.2 km/s.',
    funds: 8_000, knowledge: 150, royalty: 80, available: g => g.altitude >= 100,
  },
  guidance: {
    title: 'Guidance computer', effect: 'Turn downrange at speed. +2.8 km/s.',
    funds: 8_000, knowledge: 180, royalty: 80, available: g => g.altitude >= 100,
  },
  vacuum: {
    title: 'Vacuum nozzle', effect: 'Improve upper stage efficiency. +1.4 km/s.',
    funds: 10_000, knowledge: 210, royalty: 100, available: g => g.projects.includes('staging'),
  },
  fairing: {
    title: 'Wide fairing', effect: 'Carry communications satellites. 300 kg.',
    funds: 100_000, knowledge: 90, royalty: 250, available: g => g.contracts >= 1,
  },
  scheduling: {
    title: 'Launch operations', effect: 'Automatically repeat the selected contract.',
    funds: 150_000, knowledge: 120, royalty: 300, available: g => g.contracts >= 3,
  },
  cluster: {
    title: 'Engine cluster', effect: 'Launch science missions. 500 kg.',
    funds: 350_000, knowledge: 180, royalty: 500, available: g => g.projects.includes('fairing'),
  },
  heavy: {
    title: 'Heavy lift', effect: 'Take on classified contracts. 800 kg.',
    funds: 800_000, knowledge: 300, royalty: 800, available: g => g.projects.includes('cluster'),
  },
  reuse: {
    title: 'Reusable boosters', effect: 'Recover the first stage. Twice as many flights.',
    funds: 1_300_000, knowledge: 360, royalty: 1000, available: g => g.contracts >= 20,
  },
  workshop: {
    title: 'Orbital assembly', effect: 'Build a workshop above Earth for lunar missions.',
    funds: 2_000_000, knowledge: 480, royalty: 1500, available: g => g.projects.includes('heavy'),
  },
  depot: {
    title: 'Orbital refueling', effect: 'Use recovered boosters to supply a fuel depot.',
    funds: 3_000_000, knowledge: 650, royalty: 2000,
    available: g => g.projects.includes('reuse') && g.projects.includes('workshop'),
  },
  lander: {
    title: 'Lunar lander', effect: 'Open a 1,000 kg cargo route to the Moon.',
    funds: 4_000_000, knowledge: 800, royalty: 2500, available: g => g.projects.includes('depot'),
  },
} satisfies Record<Tech, Project>

export function offered(g: Game, id: Tech) {
  return !g.settled && !g.projects.includes('lander') && !g.projects.includes(id) && projects[id].available(g)
}

export function affordable(g: Game, p: Project) {
  return g.funds >= p.funds && g.knowledge >= p.knowledge
}

export function royalties(g: Game) {
  const income = g.projects.reduce((sum, id) => sum + projects[id].royalty, 0)
  const salary = g.projects.includes('engineer') && !g.projects.includes('lander') ? 50 : 0
  return income - salary
}

export function research(g: Game, id: Tech) {
  const p = projects[id]
  if (!offered(g, id) || !affordable(g, p)) return
  const before = stage(g)
  g.funds -= p.funds
  g.knowledge -= p.knowledge
  g.projects.push(id)
  if (id === 'engineer') g.nextTest = g.elapsed + 2000
  if (id === 'lander') g.repeat = false
  record(g, p.title + ' · ' + p.effect)
  if (before === 'ignition' && stage(g) === 'space') record(g, '120 kN. We have a flight vehicle.', true)
  if (id === 'lander') record(g, 'Tranquility Base selected. The first lander is ready for cargo.', true)
}
