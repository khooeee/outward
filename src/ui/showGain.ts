import { element } from './format.ts'

export function showGain(points: number) {
  if (!points || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const gain = document.createElement('span')
  gain.className = points > 1 ? 'gain bonus' : 'gain'
  gain.setAttribute('aria-hidden', 'true')
  gain.textContent = '+' + points + ' KP'
  element('test-engine').append(gain)
  gain.animate([
    { transform: 'translateY(0)', opacity: 1 },
    { transform: 'translateY(-60px)', opacity: 0 },
  ], 480).onfinish = () => gain.remove()
}
