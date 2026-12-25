import { fishValue } from '../game/fishing.ts'
import { pondIds, ponds, type Pond } from '../game/ponds.ts'
import type { Game } from '../game/state.ts'
import { money } from './format.ts'
import { icon } from './icons.ts'

function pondRow(g: Game, id: Pond) {
  const pond = ponds[id]
  const count = g.fish[id]
  const value = fishValue(g, id)
  return `<div class="pond">
    <div class="pond-label">
      <strong>${pond.name}</strong>
      <small>${pond.fish} · ${money(value)} each · ${count} caught</small>
    </div>
    <button class="secondary pond-action" data-action="fish-${id}" aria-label="Catch a ${pond.fish} at ${pond.name}">
      ${icon('water')}Catch
    </button>
    <button class="secondary pond-action" data-action="sell-${id}" ${count ? '' : 'disabled'}
      aria-label="Sell ${count} fish from ${pond.name}">
      ${icon('money')}Sell${count ? ` ${count}` : ''}<span class="detail">${count ? money(value * count) : ''}</span>
    </button>
  </div>`
}

export function fishingPanel(g: Game) {
  if (g.settled) return ''
  return `<div class="section-head"><h2>Nearby ponds</h2><span class="micro">Batch sales pay more</span></div>
    <div class="ponds">${pondIds.map(id => pondRow(g, id)).join('')}</div>`
}
