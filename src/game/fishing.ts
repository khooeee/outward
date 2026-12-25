import { pitchReward } from './flight.ts'
import { pondIds, ponds, type Pond } from './ponds.ts'
import { record, type Game } from './state.ts'

export function fishValue(g: Game, pond: Pond) {
  return pitchReward(g) * ponds[pond].multiplier
}

export function catchFish(g: Game, pond: Pond) {
  if (g.settled || !pondIds.includes(pond)) return 0
  g.fish[pond]++
  return 1
}

export function sellFish(g: Game, pond: Pond) {
  if (g.settled || !pondIds.includes(pond) || !g.fish[pond]) return 0
  const count = g.fish[pond]
  const amount = fishValue(g, pond) * count
  g.fish[pond] = 0
  g.funds += amount
  record(g, `Sold ${count} fish from ${ponds[pond].name} for $${amount.toLocaleString('en-US')}.`)
  return amount
}
