import { range } from '../art/range.ts'
import { space } from '../art/space.ts'
import { cargoIds } from '../game/catalog.ts'
import { payload } from '../game/flight.ts'
import { stage, thrust, type Game } from '../game/state.ts'
import { element, html, label } from './format.ts'

function reading(g: Game, progress: number): [string, number, number, string] {
  if (g.flight?.kind === 'probe') {
    const ascent = Math.min(1, progress * 1.05) ** 2
    return g.altitude < 100
      ? ['Altitude', Math.floor(g.flight.altitude * ascent), 100, 'km']
      : ['Orbital speed', Math.floor(g.flight.speed * ascent) / 10, 7.8, 'km/s']
  }
  switch (stage(g)) {
    case 'ignition': return ['Engine thrust', thrust(g), 120, 'kN']
    case 'space': return ['Peak altitude', g.altitude, 100, 'km']
    case 'orbit': return ['Orbital speed', g.speed / 10, 7.8, 'km/s']
    case 'business': {
      if (!g.projects.includes('reuse')) return ['Discarded boosters', g.contracts, 20, '']
      const built = g.projects.filter(id => id === 'workshop' || id === 'depot').length
      return ['Lunar preparations', built, 3, '']
    }
    case 'moon': return g.delivered.length === cargoIds.length ? ['Systems online', g.delivered.length, cargoIds.length, '']
      : ['Lander cargo', payload(g.manifest), 1000, 'kg']
    case 'base': return ['Lunar population', 6, 10, 'settlers']
  }
}

let lastScene = ''
function draw(g: Game) {
  const lunar = g.projects.includes('lander')
  const orbit = g.speed >= 78
  const key = orbit ? [g.settled, lunar, ...g.delivered].join('-') : 'range'
  if (lastScene === key) return
  lastScene = key
  element('scene').classList.toggle('dark', orbit)
  label('location', lunar ? 'Tranquility Base' : orbit ? 'Low Earth orbit' : 'White Sands')
  html('scene', `<svg viewBox="0 0 640 386" aria-hidden="true">
    <defs>
      <pattern id="shade" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r=".85" fill="#162a39" opacity=".7"/>
      </pattern>
    </defs>
    ${orbit ? space(g) : range()}
  </svg>`)
}

export function telemetry(g: Game, firing: boolean, paused: boolean) {
  draw(g)
  const f = g.flight
  const progress = f ? (g.elapsed - f.start) / (f.end - f.start) : 0
  const [metric, amount, target, unit] = reading(g, progress)
  label('metric', metric)
  const value = amount.toLocaleString('en-US')
  html('reading', `<b>${value}</b> ${target ? '/ ' + target.toLocaleString('en-US') : ''} ${unit}`)
  element('level').style.width = (target ? Math.min(100, amount / target * 100) : 100) + '%'

  const scene = element('scene')
  const landing = f?.kind === 'delivery' || f?.kind === 'crew'
  const launching = f?.kind === 'probe'
  const burn = firing && !f && stage(g) === 'ignition'
  const status = paused ? 'Paused' : g.settled ? 'Inhabited' : f ? (landing ? 'In transit' : 'In flight')
    : burn ? 'Firing' : g.speed >= 78 ? 'Online' : 'Standby'
  label('status', status)
  element('status').classList.toggle('active', !!f || burn || g.settled)
  scene.classList.toggle('burn', burn || launching)
  scene.classList.toggle('departing', launching && progress > .5)
  if (g.speed < 78) {
    const lift = launching ? -405 * Math.min(1, Math.pow(progress * 1.6, 2)) : 0
    element('rocket').style.transform = 'translateY(' + lift + 'px)'
  }
  if (g.projects.includes('lander')) {
    const height = landing ? -330 * (1 - progress) ** 2 : g.delivered.length === 0 ? -350 : 0
    element('lander').style.transform = 'translateY(' + height + 'px)'
  }
}
