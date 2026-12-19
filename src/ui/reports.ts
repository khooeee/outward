import { affordable, offered, projects, techIds } from '../game/research.ts'
import { type Game } from '../game/state.ts'
import { date, html, money, label, element } from './format.ts'
import { icon } from './icons.ts'

function research(g: Game) {
  if (g.projects.includes('lander')) return ''
  const available = techIds.filter(id => offered(g, id))
  const unlocked = available.filter(id => affordable(g, projects[id])).length
  const head = `<div class="section-head"><h2>Research</h2>
    <span class="micro">${unlocked ? unlocked + ' ready' : g.tests < 3 ? g.tests + ' / 3 tests' : 'KP = Knowledge'}</span></div>`
  if (available.length === 0) {
    const message = g.tests < 3 ? 'Awaiting engine test data.' : g.speed >= 78 ? 'Fly more contracts to unlock new research.'
      : 'Launch your rocket to collect new flight data.'
    return head + `<p class="pending">${message}</p>`
  }
  return head + available.map(id => {
    const p = projects[id]
    const funds = p.funds ? `<span class="usd" style="--price:${p.funds}">${money(p.funds)}</span> + ` : ''
    return `<button class="project row" data-action="buy-${id}" ${affordable(g, p) ? '' : 'disabled'}>
      <span><b>${p.title}</b><small>${p.effect}</small></span>
      <span class="cost"><span>${funds}<span class="kp" style="--price:${p.knowledge}">${p.knowledge} KP</span></span>${icon('arrow')}</span>
    </button>`
  }).join('')
}

let lastEntry: Game['log'][number] | undefined
let showingAll = false

export function reports(g: Game, expanded: boolean) {
  html('research', research(g))
  element('research').style.setProperty('--knowledge', String(g.knowledge))
  element('research').style.setProperty('--funds', String(g.funds))
  if (lastEntry === g.log[0] && expanded === showingAll) return
  lastEntry = g.log[0]
  showingAll = expanded
  element('log-expand').hidden = g.log.length <= 5
  label('log-expand', expanded ? 'Show less' : 'View all')
  const entries = g.log.slice(0, expanded ? 60 : 5).map(entry => {
    const item = document.createElement('li')
    item.classList.toggle('milestone', entry.milestone)
    const time = document.createElement('time')
    time.textContent = date(entry.time)
    const message = document.createElement('span')
    message.textContent = entry.message
    item.append(time, message)
    return item
  })
  element('log').replaceChildren(...entries)
}
