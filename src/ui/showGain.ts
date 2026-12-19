import { element } from './format.ts'

export function showGain(points: number, target = 'test-engine', text = '+' + points + ' KP') {
  if (!points || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const gain = document.createElement('span')
  gain.className = points > 1 ? 'gain bonus' : 'gain'
  gain.setAttribute('aria-hidden', 'true')
  gain.textContent = text
  element(target).append(gain)
  gain.animate([
    { transform: 'translateY(0)', opacity: 1 },
    { transform: 'translateY(-60px)', opacity: 0 },
  ], 480).onfinish = () => gain.remove()
}
