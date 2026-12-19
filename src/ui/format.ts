export const money = (value: number) => (value < 0 ? '-$' : '$') + Math.abs(value).toLocaleString('en-US')

const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export function date(elapsed: number) {
  const m = Math.floor(elapsed / 1000)
  return months[m % 12] + ' ' + (1957 + Math.floor(m / 12))
}

export const element = (id: string) => document.getElementById(id)!

export function label(id: string, value: string) {
  const el = element(id)
  if (el.textContent !== value) el.textContent = value
}

// Keep controls mounted during clock ticks and restore focus after a purchase.
const rendered = new Map<string, string>()
export function html(id: string, content: string) {
  if (rendered.get(id) === content) return
  const target = element(id)
  const before = document.activeElement as HTMLElement | null
  const action = before && target.contains(before) ? before.dataset.action : undefined
  target.innerHTML = content
  rendered.set(id, content)
  if (action) {
    const button = [...target.querySelectorAll('button')].find(b => b.dataset.action === action)
    button?.focus({ preventScroll: true })
  }
}
