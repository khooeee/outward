import test from 'node:test'
import assert from 'node:assert/strict'
import { type Contract } from '../src/game/catalog.ts'
import { advance, launch, launchCost, nextTestReward, pitch, selectCargo, selectJob, testEngine, toggleRepeat } from '../src/game/flight.ts'
import { affordable, offered, projects, research, royalties, type Tech } from '../src/game/research.ts'
import { restore } from '../src/game/save.ts'
import { newGame, stage, thrust, type Game } from '../src/game/state.ts'

// An active player runs four manual tests per second while short on KP.
function clickFor(g: Game, goal: number) {
  let clicks = 0
  while (g.knowledge < goal) {
    assert.ok(testEngine(g) > 0, 'Engine tests must be available')
    advance(g, 250)
    clicks++
  }
  return clicks
}

function startProgram() {
  const g = newGame()
  let clicks = 0
  for (const id of ['chamber', 'engineer', 'fuel'] as const) {
    clicks += clickFor(g, projects[id].knowledge)
    research(g, id)
  }
  assert.equal(thrust(g), 120)
  assert.equal(stage(g), 'space')
  return { g, clicks }
}

function finish(g: Game) {
  assert.ok(g.flight)
  advance(g, g.flight.end - g.elapsed)
}

function saveUp(g: Game, need = 0) {
  while (g.funds < Math.max(launchCost(g), need)) {
    assert.ok(g.elapsed < 2_000_000, 'Funding stalled')
    advance(g, 30_000)
  }
}

function runFlight(g: Game) {
  saveUp(g)
  launch(g)
  finish(g)
}

function reachOrbit() {
  const { g, clicks: liftoffClicks } = startProgram()
  let clicks = liftoffClicks
  runFlight(g)
  for (const id of ['alloy', 'tanks', 'staging', 'guidance', 'vacuum'] as const) {
    assert.ok(offered(g, id))
    while (g.funds < projects[id].funds) {
      runFlight(g)
      assert.ok(g.elapsed < 240_000, 'Test flights should fund the program')
    }
    clicks += clickFor(g, projects[id].knowledge)
    research(g, id)
    runFlight(g)
  }
  assert.equal(g.altitude, 108)
  assert.equal(g.speed, 78)
  assert.equal(stage(g), 'business')
  return { g, liftoffClicks, clicks }
}

test('pitching investors earns funds until the program settles', () => {
  const g = newGame()
  const before = g.funds
  assert.equal(pitch(g), 250)
  assert.equal(g.funds, before + 250)
  g.settled = true
  assert.equal(pitch(g), 0)
  assert.equal(g.funds, before + 250)
})

test('the first purchase takes 21 manual tests, even though research appears after three', () => {
  const g = newGame()
  for (let i = 1; i <= 20; i++) {
    testEngine(g)
    assert.equal(affordable(g, projects.chamber), false)
    assert.equal(affordable(g, projects.engineer), false)
  }
  testEngine(g)
  research(g, 'chamber')
  assert.deepEqual(g.projects, ['chamber'])
  assert.equal(g.knowledge, 0)
})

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
  research(g, 'engineer')
  assert.deepEqual(g.projects, [])
  clickFor(g, projects.engineer.knowledge)
  research(g, 'engineer')
  const tests = g.tests
  const balance = g.knowledge
  advance(g, 1999)
  assert.equal(g.tests, tests)
  advance(g, 1)
  assert.equal(g.tests, tests + 1)
  assert.equal(g.knowledge, balance + 1)
  clickFor(g, projects.engineer.knowledge)
  const before = g.knowledge
  const funds = g.funds
  research(g, 'engineer')
  assert.equal(g.funds, funds)
  assert.equal(g.knowledge, before)
  research(g, 'fuel')
  assert.deepEqual(g.projects, ['engineer'])
})

test('launch configuration is fixed at liftoff, space precedes orbit', () => {
  const { g } = startProgram()
  runFlight(g)
  assert.equal(g.altitude, 42)
  clickFor(g, projects.alloy.knowledge)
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
  clickFor(g, projects.tanks.knowledge)
  research(g, 'tanks')
  runFlight(g)
  assert.equal(stage(g), 'orbit')
  assert.equal(g.speed, 4)
  assert.ok(offered(g, 'staging'))
})

test('six rapid manual tests pay the displayed rewards without interrupting a contract', () => {
  const { g } = reachOrbit()
  saveUp(g)
  launch(g)
  const flight = g.flight
  const before = g.knowledge
  for (let i = 0; i < 6; i++) {
    const preview = nextTestReward(g)
    assert.equal(testEngine(g), preview)
  }
  assert.equal(g.knowledge - before, 9)
  assert.equal(g.flight, flight)
  finish(g)
  assert.equal(g.contracts, 1)
})

test('capacity limits, automatic launches and in-flight selection survive reloads', () => {
  const { g } = reachOrbit()
  selectJob(g, 'classified')
  assert.equal(g.job, 'weather')
  toggleRepeat(g)
  assert.equal(g.repeat, false)
  for (let i = 0; i < 5; i++) runFlight(g)
  clickFor(g, projects.fairing.knowledge + projects.scheduling.knowledge)
  research(g, 'fairing')
  saveUp(g, projects.scheduling.funds)
  research(g, 'scheduling')
  saveUp(g)
  toggleRepeat(g)
  const before = g.funds
  const t0 = g.elapsed
  advance(g, 3456)
  selectJob(g, 'telecom')
  const reloaded = restore(JSON.stringify(g))
  advance(reloaded, 24_544)
  for (let i = 0; i < 24544; i += 1) advance(g, 1)
  assert.deepEqual(reloaded, g)
  assert.equal(g.contracts, 7)
  const months = Math.floor(g.elapsed / 1000) - Math.floor(t0 / 1000)
  assert.equal(g.funds, before + 50_000 + royalties(g) * months)
  toggleRepeat(g)
  finish(g)
  assert.equal(g.flight, null)
  assert.equal(g.contracts, 8)
})

test('the entire chapter is winnable from a fresh save within the planned time', t => {
  const { g, liftoffClicks, clicks } = reachOrbit()
  t.diagnostic(`Manual clicks at 4 per second with an engineer: ${liftoffClicks} for liftoff, ${clicks} through orbit`)
  assert.ok(liftoffClicks >= 100 && liftoffClicks <= 160)
  assert.ok(clicks >= 400 && clicks <= 650)
  function fund(id: Tech, commercial: Contract) {
    while (!offered(g, id) || !affordable(g, projects[id])) {
      assert.ok(g.elapsed < 1_200_000, 'Progress stalled at ' + id)
      if (g.funds >= projects[id].funds && g.knowledge < projects[id].knowledge && !g.projects.includes('cluster')) {
        clickFor(g, projects[id].knowledge)
        continue
      }
      const needScience = g.funds >= projects[id].funds && g.knowledge < projects[id].knowledge && g.projects.includes('cluster')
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
  assert.equal(testEngine(g), 0)
  assert.equal(g.repeat, false)
  if (g.flight) finish(g)
  assert.equal(g.flight, null)
  t.diagnostic('Lunar cargo unlocked after ' + g.elapsed / 1000 + ' seconds at 1×')
  launch(g)
  assert.equal(g.flight, null)
  selectCargo(g, 'rover')
  selectCargo(g, 'solar')
  selectCargo(g, 'lab')
  assert.deepEqual(g.manifest, ['rover', 'solar'])
  saveUp(g)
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
  saveUp(saved)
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
