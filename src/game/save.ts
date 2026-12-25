import { cargoIds, contractIds } from './catalog.ts'
import { payload } from './flight.ts'
import { pondIds } from './ponds.ts'
import { techIds } from './research.ts'
import { newGame, type Game } from './state.ts'

const integer = (x: number) => Number.isSafeInteger(x) && x >= 0
const subset = <T>(items: T[], keys: readonly T[]) => Array.isArray(items)
  && new Set(items).size === items.length && items.every(item => keys.includes(item))

function validFish(fish: Game['fish']) {
  return typeof fish === 'object' && fish !== null && !Array.isArray(fish)
    && Object.keys(fish).length === pondIds.length
    && pondIds.every(id => integer(fish[id]))
}

function validFlight(g: Game) {
  const f = g.flight
  if (f === null) return true
  if (!integer(f.start) || !integer(f.end) || f.start > g.elapsed || f.end <= g.elapsed) return false
  switch (f.kind) {
    case 'contract': return contractIds.includes(f.job)
    case 'probe': return integer(f.altitude) && integer(f.speed)
    case 'delivery': return subset(f.manifest, cargoIds) && payload(f.manifest) <= 1000
    case 'crew': return g.delivered.length === cargoIds.length
    default: return false
  }
}

export function restore(input: string | null): Game {
  if (!input) return newGame()
  try {
    const g: Game = JSON.parse(input)
    const fish = g.fish ?? newGame().fish
    if ([g.elapsed, g.knowledge, g.tests, g.nextTest, g.altitude, g.speed, g.flights, g.contracts].every(integer)
      && Number.isSafeInteger(g.funds) && validFish(fish)
      && typeof g.settled === 'boolean' && typeof g.repeat === 'boolean' && contractIds.includes(g.job)
      && subset(g.projects, techIds)
      && (!g.projects.includes('lander') || g.speed >= 78)
      && (!g.settled || g.projects.includes('lander') && g.delivered.length === cargoIds.length)
      && subset([...g.manifest, ...g.delivered], cargoIds)
      && Array.isArray(g.manifest) && Array.isArray(g.delivered) && payload(g.manifest) <= 1000
      && (!g.projects.includes('engineer') || g.projects.includes('lander') || g.nextTest > g.elapsed)
      && Array.isArray(g.log) && g.log.length <= 60 && g.log.every(e => integer(e.time) && typeof e.message === 'string')
      && validFlight(g)) {
      g.fish = fish
      return g
    }
  } catch {
    // A truncated or incompatible save shouldn't prevent a new program.
  }
  return newGame()
}
