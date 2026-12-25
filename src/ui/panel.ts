import { cargo, cargoIds, contractIds, contracts } from '../game/catalog.ts'
import { launchCost, nextTestReward, payload, pitchReward, profile } from '../game/flight.ts'
import { royalties } from '../game/research.ts'
import { capacity, stage, type Game } from '../game/state.ts'
import { html, label, money, element } from './format.ts'
import { icon } from './icons.ts'
import { fishingPanel } from './fishing.ts'

function objective(g: Game): [string, string] {
  switch (stage(g)) {
    case 'ignition':
      if (g.tests < 3) return ['Ignition', 'Test the engine to gain knowledge. Three tests will unlock your first research projects.']
      if (!g.projects.includes('chamber')) return ['Ignition', 'Research a reinforced chamber to withstand higher pressure. Reach 120 kN for liftoff.']
      return ['Ignition', 'Switch to liquid propellant and reach 120 kN of thrust to clear the launch tower.']
    case 'space':
      return ['Reach space', g.flights ? 'Improve the airframe and tanks to cross 100 km. Every flight earns funding and knowledge.'
        : 'The rocket is ready. Launch a test flight to measure its peak altitude and unlock flight research.']
    case 'orbit': return ['Stay there', 'You made it to space. Now build up enough sideways speed to stay in orbit. Aim for 7.8 km/s.']
    case 'business':
      if (g.contracts < 1) return ['Open for business', 'Launch a weather satellite for your first customer. New contracts fund larger rockets.']
      if (!g.projects.includes('heavy')) return ['Open for business', 'Expand payload capacity to unlock new contracts. Fly observatories to earn knowledge.']
      if (g.contracts >= 20 && !g.projects.includes('reuse')) return ['The cost of flight', 'Research reusable boosters to cut turnaround time in half.']
      if (!g.projects.includes('reuse')) return ['The cost of flight', 'Each contract discards a booster. Recover one after 20 contracts to double your launch rate.']
      return ['Beyond Earth', 'Assemble a lunar lander in orbit. Every launch has a price — keep a reserve for the Moon.']
    case 'moon': return g.delivered.length === cargoIds.length
      ? ['Crew cleared', 'Power, water ice, shelter, surveys and communications are in place. Six volunteers await your signal.']
      : ['Moonbound', 'Equip Tranquility Base for its first crew. Send all five systems over multiple flights, up to 1,000 kg at a time.']
    case 'base': return ['A second home', 'Six settlers look up at Earth. For the first time in history, everyone on the Moon lives there.']
  }
}

function row(symbol: Parameters<typeof icon>[0], name: string, value: string) {
  return `<div class="stat row"><span>${icon(symbol)}${name}</span><strong>${value}</strong></div>`
}

function stats(g: Game) {
  if (g.settled) return row('battery', 'Power generation', '12 kW') + row('water', 'Water reserves', '68 days')
    + row('launch', 'Earth dependency', '100%')
  if (stage(g) === 'moon') return row('money', 'Funding', money(g.funds))
    + row('launch', 'Delivered', payload(g.delivered).toLocaleString('en-US') + ' kg')
    + row('spark', 'Licensing', '+' + money(royalties(g)) + '/mo')
  const passive = royalties(g)
  return row('money', 'Funding', money(g.funds)) + row('science', 'Knowledge', g.knowledge.toLocaleString('en-US') + ' KP')
    + (stage(g) === 'business' ? row('launch', 'Payload capacity', capacity(g) + ' kg') : '')
    + (passive > 0 ? row('spark', 'Licensing', '+' + money(passive) + '/mo') : '')
    + (g.projects.includes('engineer') && stage(g) !== 'moon' && stage(g) !== 'base' ? row('crew', 'Engineer', '1 test / 2s') : '')
}

function options(g: Game) {
  if (stage(g) === 'business') return `<div class="choices">` + contractIds.map(id => {
    const c = contracts[id]
    const locked = c.kg > capacity(g)
    const payout = [c.funds && money(c.funds), c.knowledge && c.knowledge + ' KP'].filter(Boolean).join(' + ')
    return `<button class="choice row" data-action="job-${id}" aria-pressed="${g.job === id}" ${locked ? 'disabled' : ''}>
      <span>${c.name}</span><small>${locked ? c.kg + ' kg' : payout}</small>
    </button>`
  }).join('') + '</div>'
  if (stage(g) === 'moon' && g.delivered.length < cargoIds.length) {
    return '<div class="choices">' + cargoIds.map(id => {
      const c = cargo[id]
      const sent = g.delivered.includes(id)
      const selected = g.manifest.includes(id)
      const disabled = g.flight || sent || (!selected && payload(g.manifest) + c.kg > 1000)
      return `<button class="choice row cargo" data-action="cargo-${id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}>
        <span>${c.name}<small>${c.benefit}</small></span><small>${sent ? 'Delivered' : c.kg + ' kg'}</small>
      </button>`
    }).join('') + '</div>'
  }
  return ''
}

function testButton(style: 'primary' | 'secondary') {
  return `<button class="${style}" id="test-engine" data-action="test">
    ${icon('fire')}Test engine <span class="detail" id="test-reward"></span></button>`
}

function action(g: Game) {
  const current = stage(g)
  if (g.settled) return `<div class="end"><b>Chapter one complete</b><p>${g.flights} flights · ${g.tests} engine tests · 6 lunar residents</p></div>`
  if (current === 'ignition') return testButton('primary')
  if (g.flight) {
    const f = g.flight
    const name = f.kind === 'contract' ? contracts[f.job].name : f.kind === 'probe' ? 'Flight in progress'
      : f.kind === 'crew' ? 'Crew in transit' : 'Lander in transit'
    return `<div class="primary busy" role="status"><div id="flight-meter"></div>${name}<span id="countdown" class="detail"></span></div>`
  }
  let verb = 'Launch rocket'
  let detail = profile(g).altitude + ' km'
  let disabled = false
  const cost = launchCost(g)
  if (cost) detail += ' · ' + money(cost)
  if (current === 'orbit') detail = (profile(g).speed / 10).toFixed(1) + ' km/s' + (cost ? ' · ' + money(cost) : '')
  if (current === 'business') {
    verb = 'Launch contract'
    detail = (g.projects.includes('reuse') ? '7s' : '14s') + ' · ' + money(cost)
  }
  if (current === 'moon') {
    const ready = g.delivered.length === cargoIds.length
    verb = ready ? 'Send first crew' : 'Launch lander'
    detail = (ready ? '6 settlers' : payload(g.manifest) + ' kg') + ' · ' + money(cost)
    disabled = !ready && !g.manifest.length
  }
  disabled = disabled || (cost > g.funds && current !== 'space' && current !== 'orbit')
  return `<button class="primary" data-action="launch" ${disabled ? 'disabled' : ''}>
    ${icon('launch')}${verb}<span class="detail">${detail}</span></button>`
}

function pitchButton() {
  return `<button class="secondary" id="pitch-funds" data-action="pitch">
    ${icon('money')}Pitch investors <span class="detail" id="pitch-reward"></span></button>`
}

function auxiliary(g: Game) {
  const pitch = g.settled ? '' : pitchButton()
  switch (stage(g)) {
    case 'ignition': return pitch
    case 'orbit':
    case 'space': return testButton('secondary') + pitch
    case 'business': {
      const repeat = g.projects.includes('scheduling')
        ? `<button class="secondary" data-action="repeat" aria-pressed="${g.repeat}">
            <span class="switch"></span>Repeat selected contract${g.repeat ? ' · On' : ''}</button>` : ''
      return testButton('secondary') + repeat + pitch
    }
    case 'moon': return pitch
    case 'base': return '<button class="secondary" data-action="restart">Start a new program</button>'
  }
}

export function panel(g: Game) {
  const [title, brief] = objective(g)
  label('phase', g.projects.includes('lander') ? 'Phase 02   /   The Moon' : 'Phase 01   /   Liftoff')
  label('objective', title)
  label('brief', brief)
  html('stats', stats(g))
  html('options', options(g))
  html('action', action(g))
  html('auxiliary', auxiliary(g))
  html('fishing', fishingPanel(g))
  if (!g.settled) label('pitch-reward', '+' + money(pitchReward(g)))
  if (!g.projects.includes('lander')) label('test-reward', '+' + nextTestReward(g) + ' KP')
  if (g.flight) {
    const left = g.flight.end - g.elapsed
    label('countdown', Math.ceil(left / 1000) + 's')
    element('flight-meter').style.width = 100 * (1 - left / (g.flight.end - g.flight.start)) + '%'
  }
}
