import { cargoIds, contractIds } from './game/catalog.ts'
import { advance, launch, pitch, selectCargo, selectJob, testEngine, toggleRepeat } from './game/flight.ts'
import { catchFish, sellFish } from './game/fishing.ts'
import { pondIds } from './game/ponds.ts'
import { research, techIds } from './game/research.ts'
import { restore } from './game/save.ts'
import { newGame } from './game/state.ts'
import { date, element, html, label, money } from './ui/format.ts'
import { icon } from './ui/icons.ts'
import { showGain } from './ui/showGain.ts'
import { panel } from './ui/panel.ts'
import { reports } from './ui/reports.ts'
import { chime } from './ui/sound.ts'
import { telemetry } from './ui/telemetry.ts'

const key = 'outward:program:v1'
const dialog = element('dialog') as HTMLDialogElement
let storageOK = true
let game = newGame()
try {
  game = restore(localStorage.getItem(key))
} catch {
  storageOK = false
}

let paused = false
let sound = false
let rate = 1
let expanded = false
let last = performance.now()
let lastSave = last
let activeUntil = 0

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(game))
    storageOK = true
  } catch {
    storageOK = false
  }
  lastSave = performance.now()
}

function render() {
  label('date', date(game.elapsed))
  label('rate', rate + '×')
  html('pause', icon(paused ? 'play' : 'pause'))
  html('sound', icon(sound ? 'sound' : 'muted'))
  html('settings', icon('settings'))
  for (const [id, description] of [
    ['pause', paused ? 'Resume game' : 'Pause game'],
    ['rate', 'Change game speed, currently ' + rate + '×'],
    ['sound', sound ? 'Turn sound off' : 'Turn sound on'],
  ] as const) {
    element(id).title = description
    element(id).setAttribute('aria-label', description)
  }
  document.body.classList.toggle('paused', paused || dialog.open)
  document.querySelector('main')!.inert = paused
  element('pause').toggleAttribute('disabled', game.settled)
  element('rate').toggleAttribute('disabled', game.settled)
  panel(game)
  reports(game, expanded)
  telemetry(game, activeUntil > performance.now(), paused)
}

function settings(restart: boolean) {
  if (!dialog.open) dialog.showModal()
  label('settings-title', restart ? 'Start over?' : 'Mission control')
  html('dialog-content', restart
    ? `<p>This will erase the current program and return to the first engine test.</p>
       <button class="primary" data-action="confirm">Erase and restart</button>
       <button class="secondary" data-action="close">Cancel</button>`
    : `<p>Run tests, spend knowledge on research and launch when ready. New projects appear as your program grows.</p>
       <p>One second advances the calendar by one month at normal speed. Use the speed control to cycle through 1×, 2× and 4×.</p>
       <p>${storageOK ? 'Your program saves automatically in this browser.' : 'Browser storage is unavailable. Progress will be lost when you leave.'} Time stops while the tab is hidden.</p>
       <button class="primary" data-action="close">Return to program</button>
       <button class="secondary" data-action="restart">Start over</button>`)
  dialog.querySelector<HTMLButtonElement>('button.close')!.focus()
}

function act(action: string) {
  if (action === 'pause') paused = !paused
  else if (action === 'rate') rate = rate === 4 ? 1 : rate * 2
  else if (action === 'sound') {
    sound = !sound
    if (sound) chime('research')
  } else if (action === 'settings' || action === 'restart') settings(action === 'restart')
  else if (action === 'close') dialog.close()
  else if (action === 'confirm') {
    game = newGame()
    paused = expanded = false
    rate = 1
    activeUntil = 0
    dialog.close()
  } else if (!paused && !dialog.open) {
    if (action === 'test') {
      showGain(testEngine(game))
      activeUntil = performance.now() + 580
      if (sound) chime('fire')
    } else if (action === 'pitch') {
      const amount = pitch(game)
      showGain(amount, 'pitch-funds', '+' + money(amount))
      if (sound) chime('research')
    } else if (action === 'launch') {
      launch(game)
      if (sound) chime('launch')
    } else if (action === 'repeat') toggleRepeat(game)
    else if (action === 'log') expanded = !expanded
    else {
      const pond = pondIds.find(id => action === 'fish-' + id)
      const sale = pondIds.find(id => action === 'sell-' + id)
      const project = techIds.find(id => action === 'buy-' + id)
      const job = contractIds.find(id => action === 'job-' + id)
      const item = cargoIds.find(id => action === 'cargo-' + id)
      if (pond) {
        catchFish(game, pond)
        if (sound) chime('research')
      }
      if (sale) {
        const amount = sellFish(game, sale)
        if (amount && sound) chime('success')
      }
      if (project) {
        research(game, project)
        if (sound) chime('research')
      }
      if (job) selectJob(game, job)
      if (item) selectCargo(game, item)
    }
  }
  save()
  render()
}

function tick() {
  const now = performance.now()
  const delta = Math.floor(now - last)
  last += delta
  if (paused || game.settled || document.hidden || dialog.open || !game.tests) return
  const flights = game.flights
  advance(game, delta * rate)
  if (flights !== game.flights && sound) chime('success')
  if (flights !== game.flights || now - lastSave >= 2000) save()
  render()
}

dialog.addEventListener('close', () => {
  last = performance.now()
  render()
})
document.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest('button')
  if (!button?.dataset.action || button.disabled) return
  tick()
  act(button.dataset.action)
})
document.addEventListener('visibilitychange', () => {
  last = performance.now()
  if (document.hidden) save()
})
window.addEventListener('pagehide', save)
render()
setInterval(tick, 50)
