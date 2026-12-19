import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, launch, selectCargo, testEngine } from '../src/game/flight.ts'
import { offered, projects, research } from '../src/game/research.ts'
import { restore } from '../src/game/save.ts'
import { newGame, stage } from '../src/game/state.ts'

test('an unstaffed program can earn the cost of the next upgrade by flying again', () => {
  const g = newGame()
  const target = projects.chamber.knowledge + projects.fuel.knowledge + projects.tanks.knowledge
    + projects.alloy.knowledge + projects.staging.knowledge
  while (g.knowledge < target) assert.ok(testEngine(g) > 0)
  research(g, 'chamber')
  research(g, 'fuel')
  launch(g)
  advance(g, 7000)
  research(g, 'tanks')
  research(g, 'alloy')
  assert.ok(g.funds >= 2_500)
  launch(g)
  advance(g, 7000)
  assert.equal(stage(g), 'orbit')
  launch(g)
  advance(g, 7000)
  assert.ok(offered(g, 'staging'))
  launch(g)
  advance(g, 7000)
  research(g, 'staging')
  assert.ok(g.projects.includes('staging'))
})

test('changing a manifest never duplicates or drops an item in transit', () => {
  const g = newGame()
  g.speed = 78
  g.funds = 1_000_000
  g.projects.push('lander')
  selectCargo(g, 'solar')
  selectCargo(g, 'solar')
  assert.deepEqual(g.manifest, [])
  selectCargo(g, 'relay')
  launch(g)
  advance(g, 15_999)
  assert.deepEqual(g.delivered, [])
  selectCargo(g, 'solar')
  advance(g, 1)
  assert.deepEqual(g.delivered, ['relay'])
  assert.deepEqual(g.manifest, [])
  selectCargo(g, 'solar')
  launch(g)
  advance(g, 8000)
  assert.deepEqual(g.delivered, ['relay', 'solar'])
})

test('missing, truncated and incompatible saves start a fresh program', () => {
  for (const input of [null, '{', 'null', '{}', JSON.stringify({ ...newGame(), projects: ['unknown'] }),
    JSON.stringify({ ...newGame(), flight: { kind: 'probe', end: 0 } }),
    JSON.stringify({ ...newGame(), manifest: ['rover', 'robot'] }),
    JSON.stringify({ ...newGame(), projects: ['engineer'], nextTest: -1 })]) {
    assert.deepEqual(restore(input), newGame())
  }
})
