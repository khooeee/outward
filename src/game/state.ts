import type { Cargo, Contract } from './catalog.ts'
import type { Pond } from './ponds.ts'
import type { Tech } from './research.ts'

export type Mission = { kind: 'probe', altitude: number, speed: number }
  | { kind: 'contract', job: Contract }
  | { kind: 'delivery', manifest: Cargo[] }
  | { kind: 'crew' }

export type Game = {
  elapsed: number
  funds: number
  fish: Record<Pond, number>
  knowledge: number
  tests: number
  nextTest: number
  projects: Tech[]
  altitude: number
  speed: number
  flights: number
  contracts: number
  job: Contract
  repeat: boolean
  flight: (Mission & { start: number, end: number }) | null
  manifest: Cargo[]
  delivered: Cargo[]
  settled: boolean
  log: { time: number, message: string, milestone: boolean }[]
}

export function newGame(): Game {
  return {
    elapsed: 0, funds: 10_000, knowledge: 0, tests: 0, nextTest: 0,
    fish: { willow: 0, blue: 0 },
    projects: [], altitude: 0, speed: 0, flights: 0, contracts: 0,
    job: 'weather', repeat: false, flight: null, manifest: [], delivered: [], settled: false,
    log: [
      { time: 0, message: 'Test stand ready. The range is clear.', milestone: false },
      { time: 0, message: 'Space program authorized. Initial funding of $10,000 approved.', milestone: true },
    ],
  }
}

export function record(game: Game, message: string, milestone = false) {
  game.log.unshift({ time: game.elapsed, message, milestone })
  game.log.length = Math.min(60, game.log.length)
}

export function stage(game: Game) {
  if (game.settled) return 'base'
  if (game.projects.includes('lander')) return 'moon'
  if (game.speed >= 78) return 'business'
  if (game.altitude >= 100) return 'orbit'
  if (thrust(game) >= 120) return 'space'
  return 'ignition'
}

export function thrust(game: Game) {
  return Math.min(8, game.tests) * 5
    + (game.projects.includes('chamber') ? 30 : 0)
    + (game.projects.includes('fuel') ? 50 : 0)
}

export function capacity(game: Game) {
  if (game.projects.includes('heavy')) return 800
  if (game.projects.includes('cluster')) return 500
  if (game.projects.includes('fairing')) return 300
  return 100
}
