import test from 'node:test'
import assert from 'node:assert/strict'
import { type Contract } from '../src/game/catalog.ts'
import { advance, launch, selectCargo, selectJob, testEngine, toggleRepeat } from '../src/game/flight.ts'
import { affordable, offered, projects, research, type Tech } from '../src/game/research.ts'
import { restore } from '../src/game/save.ts'
import { newGame, stage, thrust, type Game } from '../src/game/state.ts'

function startProgram() {
  const g = newGame()
  for (let i = 0; i < 3; i++) testEngine(g)
  research(g, 'engineer')
  advance(g, 27_000)
  research(g, 'chamber')
  research(g, 'fuel')
  assert.equal(thrust(g), 120)
  assert.equal(stage(g), 'space')
  return g
}

function finish(g: Game) {
  assert.ok(g.flight)
  advance(g, g.flight.end - g.elapsed)
}

function runFlight(g: Game) {
  launch(g)
  finish(g)
}

function reachOrbit() {
  const g = startProgram()
  runFlight(g)
  for (const id of ['alloy', 'tanks', 'staging', 'guidance', 'vacuum'] as const) {
    assert.ok(offered(g, id))
    while (!affordable(g, projects[id])) {
      runFlight(g)
      assert.ok(g.elapsed < 240_000, 'Test flights should fund the program')
    }
    research(g, id)
    runFlight(g)
  }
  assert.equal(g.altitude, 108)
  assert.equal(g.speed, 78)
  assert.equal(stage(g), 'business')
  return g
}

test('research requires discovery, funds and knowledge, and charges once', () => {
  const g = newGame()
  launch(g)
  assert.equal(g.flight, null)
  testEngine(g)
  testEngine(g)
  assert.equal(offered(g, 'chamber'), false)
  testEngine(g)
  assert.equal(offered(g, 'chamber'), true)
  research(g, 'chamber')
  assert.deepEqual(g.projects, [])
  research(g, 'engineer')
  advance(g, 5999)
  assert.equal(g.tests, 5)
  advance(g, 1)
  assert.equal(g.tests, 6)
  assert.equal(g.knowledge, 6)
  research(g, 'engineer')
  assert.equal(g.funds, 8000)
  assert.equal(g.knowledge, 6)
  research(g, 'fuel')
  assert.deepEqual(g.projects, ['engineer'])
})

test('launch configuration is fixed at liftoff, space precedes orbit', () => {
  const g = startProgram()
  runFlight(g)
  assert.equal(g.altitude, 42)
  launch(g)
  advance(g, 2000)
  assert.ok(affordable(g, projects.alloy))
  research(g, 'alloy')
  launch(g)
  finish(g)
  assert.equal(g.flights, 2)
  assert.equal(g.altitude, 42)
  runFlight(g)
  assert.equal(g.altitude, 76)
  research(g, 'tanks')
  runFlight(g)
  assert.equal(stage(g), 'orbit')
  assert.equal(g.speed, 4)
  assert.ok(offered(g, 'staging'))
})

test('capacity limits, automatic launches and in-flight selection survive reloads', () => {
  const g = reachOrbit()
  selectJob(g, 'classified')
  assert.equal(g.job, 'weather')
  toggleRepeat(g)
  assert.equal(g.repeat, false)
  for (let i = 0; i < 5; i++) runFlight(g)
  research(g, 'fairing')
  research(g, 'scheduling')
  toggleRepeat(g)
  const before = g.funds
  advance(g, 3456)
  selectJob(g, 'telecom')
  const reloaded = restore(JSON.stringify(g))
  advance(reloaded, 24_544)
  for (let i = 0; i < 24544; i += 1) advance(g, 1)
  assert.deepEqual(reloaded, g)
  assert.equal(g.contracts, 7)
  assert.equal(g.funds, before + 50_000 + 120_000)
  toggleRepeat(g)
  finish(g)
  assert.equal(g.flight, null)
  assert.equal(g.contracts, 8)
})

test('the entire chapter is winnable from a fresh save within the planned time', t => {
  const g = reachOrbit()
  function fund(id: Tech, commercial: Contract) {
    while (!offered(g, id) || !affordable(g, projects[id])) {
      assert.ok(g.elapsed < 1_200_000, 'Progress stalled at ' + id)
      const needScience = g.knowledge < projects[id].knowledge && g.projects.includes('cluster')
      selectJob(g, needScience ? 'science' : commercial)
      runFlight(g)
    }
    research(g, id)
    assert.ok(g.projects.includes(id))
  }
  fund('fairing', 'weather')
  fund('scheduling', 'telecom')
  toggleRepeat(g)
  fund('cluster', 'telecom')
  fund('heavy', 'telecom')
  fund('reuse', 'classified')
  assert.ok(g.contracts >= 20)
  fund('workshop', 'classified')
  fund('depot', 'classified')
  fund('lander', 'classified')
  assert.equal(stage(g), 'moon')
  assert.equal(g.repeat, false)
  finish(g)
  assert.equal(g.flight, null)
  t.diagnostic('Lunar cargo unlocked after ' + g.elapsed / 1000 + ' seconds at 1×')
  launch(g)
  assert.equal(g.flight, null)
  selectCargo(g, 'rover')
  selectCargo(g, 'solar')
  selectCargo(g, 'lab')
  assert.deepEqual(g.manifest, ['rover', 'solar'])
  launch(g)
  selectCargo(g, 'rover')
  assert.deepEqual(g.manifest, ['rover', 'solar'])
  advance(g, 8000)
  const saved = restore(JSON.stringify(g))
  assert.deepEqual(saved, g)
  finish(saved)
  selectCargo(saved, 'solar')
  assert.equal(saved.manifest.length, 0)
  selectCargo(saved, 'robot')
  selectCargo(saved, 'relay')
  selectCargo(saved, 'lab')
  runFlight(saved)
  assert.equal(saved.delivered.length, 5)
  assert.equal(saved.settled, false)
  launch(saved)
  assert.equal(saved.flight?.kind, 'crew')
  advance(saved, 7999)
  assert.equal(saved.settled, false)
  advance(saved, 1)
  assert.equal(stage(saved), 'base')
  const end = restore(JSON.stringify(saved))
  launch(saved)
  advance(saved, 1_000_000)
  assert.deepEqual(saved, end)
  t.diagnostic('First crew landed after ' + saved.elapsed / 1000 + ' seconds at 1×')
})
