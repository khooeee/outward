import { cargo, cargoIds, contracts, type Cargo, type Contract } from './catalog.ts'
import { royalties } from './research.ts'
import { capacity, record, stage, type Game, type Mission } from './state.ts'

export function nextTestReward(g: Game) {
  return g.tests % 6 === 5 ? 4 : 1
}

export function pitchReward(g: Game) {
  if (g.settled) return 0
  const current = stage(g)
  return current === 'moon' ? 1_000 : current === 'business' ? 500 : 250
}

export function pitch(g: Game) {
  const amount = pitchReward(g)
  g.funds += amount
  return amount
}

export function testEngine(g: Game) {
  if (g.settled || g.projects.includes('lander')) return 0
  const earned = nextTestReward(g)
  g.tests++
  g.knowledge += earned
  if (g.tests === 3) record(g, 'Telemetry received. Research is now available.', true)
  if (earned > 1 && g.tests <= 12) record(g, 'Engine disassembled itself. The data survived. +4 knowledge.')
  return earned
}

export function profile(g: Game) {
  const has = (id: Game['projects'][number]) => g.projects.includes(id)
  // Store speed in tenths of a km/s so the orbital threshold is exact.
  const altitude = 42 + (has('tanks') ? 32 : 0) + (has('alloy') ? 34 : 0)
  const speed = 4 + (has('staging') ? 32 : 0) + (has('guidance') ? 28 : 0) + (has('vacuum') ? 14 : 0)
  return { altitude, speed }
}

export function payload(items: Cargo[]) {
  return items.reduce((sum, id) => sum + cargo[id].kg, 0)
}

export function selectCargo(g: Game, id: Cargo) {
  if (stage(g) !== 'moon' || g.flight || g.delivered.includes(id)) return
  if (g.manifest.includes(id)) g.manifest = g.manifest.filter(item => item !== id)
  else if (payload(g.manifest) + cargo[id].kg <= 1000) g.manifest.push(id)
}

export function selectJob(g: Game, job: Contract) {
  if (stage(g) === 'business' && contracts[job].kg <= capacity(g)) g.job = job
}

export function toggleRepeat(g: Game) {
  if (stage(g) !== 'business' || !g.projects.includes('scheduling')) return
  g.repeat = !g.repeat
  if (g.repeat && !g.flight) launch(g)
}

function depart(g: Game, mission: Mission, seconds: number) {
  g.flight = { ...mission, start: g.elapsed, end: g.elapsed + seconds * 1000 }
}

export function launchCost(g: Game) {
  switch (stage(g)) {
    case 'space':
    case 'orbit': return 1_000
    case 'business': return contracts[g.job].kg * 200
    case 'moon': return g.delivered.length === cargoIds.length ? 200_000 : 75_000
    default: return 0
  }
}

export function launch(g: Game) {
  if (g.flight) return
  const current = stage(g)
  let mission: Mission | null = null
  let seconds = 0
  if (current === 'space' || current === 'orbit') {
    mission = { kind: 'probe', ...profile(g) }
    seconds = 7
  } else if (current === 'business') {
    mission = { kind: 'contract', job: g.job }
    seconds = g.projects.includes('reuse') ? 7 : 14
  } else if (current === 'moon') {
    seconds = g.delivered.includes('relay') ? 8 : 16
    if (g.delivered.length === cargoIds.length) mission = { kind: 'crew' }
    else if (g.manifest.length > 0) mission = { kind: 'delivery', manifest: g.manifest }
  }
  if (!mission) return
  const cost = launchCost(g)
  if (cost > g.funds && mission.kind !== 'probe') {
    if (g.repeat) {
      g.repeat = false
      record(g, 'Repeat launches paused. Funding can’t cover another flight.')
    }
    return
  }
  g.funds -= cost
  depart(g, mission, seconds)
}

function probeResult(g: Game, altitude: number, speed: number) {
  const reachedSpace = g.altitude >= 100
  g.funds += reachedSpace ? 5000 : 2500
  g.knowledge += reachedSpace ? 12 : 6
  g.altitude = altitude
  g.speed = speed
  if (speed >= 78) {
    record(g, 'One complete revolution. The first satellite is still up there.', true)
    record(g, 'A weather agency would like to buy the next flight.')
  } else if (!reachedSpace && altitude >= 100) {
    record(g, 'Humanity has reached space.', true)
    record(g, 'The rocket has returned to Earth. Rather quickly.')
  } else if (reachedSpace) {
    record(g, 'Reached ' + (speed / 10).toFixed(1) + ' km/s before reentry. +$5,000 · +12 knowledge.')
  } else {
    record(g, 'Apogee ' + altitude + ' km. +$2,500 · +6 knowledge. ' +
      (g.flights === 1 ? 'Research new flight hardware.' : 'Telemetry received.'))
  }
}

function complete(g: Game, mission: Mission) {
  g.flight = null
  g.flights++
  switch (mission.kind) {
    case 'probe':
      probeResult(g, mission.altitude, mission.speed)
      break
    case 'contract': {
      const job = contracts[mission.job]
      g.contracts++
      g.funds += job.funds
      g.knowledge += job.knowledge
      record(g, job.name + ' in orbit. ' + (job.funds ? '+$' + job.funds.toLocaleString('en-US') + ' ' : '') +
        (job.knowledge ? '+' + job.knowledge + ' knowledge.' : ''))
      if (g.contracts === 20) record(g, 'Twenty boosters on the ocean floor. Could we land one instead?', true)
      if (g.repeat) launch(g)
      break
    }
    case 'delivery':
      for (const id of mission.manifest) {
        g.delivered.push(id)
        record(g, cargo[id].report)
      }
      g.manifest = []
      if (g.delivered.length === cargoIds.length) record(g, 'All lunar systems online. Cleared for human flight.', true)
      break
    case 'crew':
      g.settled = true
      record(g, 'Six people now call the Moon home. The next supply ship leaves in 42 days.', true)
      break
  }
}

// Resolve events in order so elapsed time gives the same result at any frame rate.
export function advance(g: Game, milliseconds: number) {
  if (g.settled || milliseconds <= 0) return
  const end = g.elapsed + milliseconds
  while (g.elapsed < end && !g.settled) {
    const month = Math.floor(g.elapsed / 1000) * 1000 + 1000
    const testing = g.projects.includes('engineer') && !g.projects.includes('lander')
    const next = Math.min(end, month, testing ? g.nextTest : Infinity, g.flight?.end ?? Infinity)
    g.elapsed = next
    if (next === month) g.funds += royalties(g)
    if (testing && next === g.nextTest) {
      testEngine(g)
      g.nextTest += 2000
    }
    if (g.flight && next === g.flight.end) complete(g, g.flight)
  }
}
