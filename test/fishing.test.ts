import test from 'node:test'
import assert from 'node:assert/strict'
import { pitchReward } from '../src/game/flight.ts'
import { catchFish, fishValue, sellFish } from '../src/game/fishing.ts'
import { pondIds } from '../src/game/ponds.ts'
import { restore } from '../src/game/save.ts'
import { newGame } from '../src/game/state.ts'

test('catching fish fills a pond inventory and batch sales pay above pitching', () => {
  const g = newGame()
  const initialFunds = g.funds
  assert.equal(catchFish(g, 'willow'), 1)
  assert.equal(catchFish(g, 'willow'), 1)
  assert.equal(catchFish(g, 'blue'), 1)
  assert.deepEqual(g.fish, { willow: 2, blue: 1 })
  assert.ok(fishValue(g, 'willow') > pitchReward(g))
  assert.ok(fishValue(g, 'blue') > pitchReward(g))
  const willowSale = fishValue(g, 'willow') * 2
  const blueSale = fishValue(g, 'blue')
  assert.equal(sellFish(g, 'willow'), willowSale)
  assert.equal(g.funds, initialFunds + willowSale)
  assert.deepEqual(g.fish, { willow: 0, blue: 1 })
  assert.equal(sellFish(g, 'willow'), 0)
  assert.equal(g.funds, initialFunds + willowSale)
  assert.equal(sellFish(g, 'blue'), blueSale)
  assert.equal(g.funds, initialFunds + willowSale + blueSale)
  assert.deepEqual(g.fish, { willow: 0, blue: 0 })
})

test('fish values stay above the current pitch reward as the program advances', () => {
  const g = newGame()
  for (const pond of pondIds) assert.ok(fishValue(g, pond) > pitchReward(g))
  g.speed = 78
  for (const pond of pondIds) assert.ok(fishValue(g, pond) > pitchReward(g))
  g.projects.push('lander')
  for (const pond of pondIds) assert.ok(fishValue(g, pond) > pitchReward(g))
})

test('empty sales do nothing and fishing closes after the chapter', () => {
  const g = newGame()
  const funds = g.funds
  assert.equal(sellFish(g, 'willow'), 0)
  assert.equal(g.funds, funds)
  g.fish.willow = 2
  g.settled = true
  assert.equal(catchFish(g, 'willow'), 0)
  assert.equal(sellFish(g, 'willow'), 0)
  assert.equal(g.fish.willow, 2)
  assert.equal(g.funds, funds)
})

test('fish inventory round-trips and older saves receive an empty inventory', () => {
  const g = newGame()
  catchFish(g, 'blue')
  assert.deepEqual(restore(JSON.stringify(g)), g)
  const oldSave = { ...newGame(), fish: undefined }
  assert.deepEqual(restore(JSON.stringify(oldSave)).fish, { willow: 0, blue: 0 })
  const invalid = restore(JSON.stringify({ ...newGame(), fish: { willow: -1, blue: 0 } }))
  assert.deepEqual(invalid, newGame())
})
