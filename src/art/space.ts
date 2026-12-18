import type { Game } from '../game/state.ts'

const stars = Array.from({ length: 97 }, (_, i) => {
  const x = (i * 1523 + i * i * 17) % 639
  const y = (i * 1001 + i * i * 67) % 372
  return i % 9 === 0 ? `<path d="M${x} ${y}h8m-4-4v8" stroke="currentColor"/>`
    : `<circle cx="${x}" cy="${y}" r="${i % 3 * .4 + .6}"/>`
}).join('')

const earth = `
  <g clip-path="url(#planet)">
    <circle r="220" fill="#81a8b3"/>
    <path fill="#cee0d7" d="m-222-112 59-75 51 8 12-24 45 7-31 34-9 24 63 29-13 15 21 26-49 25 19 15-6 18 37 8 46 3 23 17 47 14-4 31-26 17-9 32-24 4-30 44-1 33-18-11-6-72-20-41-32-27 12-48-21-12-24-37-41-21-20-53zM99-192l70 83-37-20-79 52-19-68z"/>
    <g fill="var(--paper)">
      <path d="M-213-76q80 3 175-39l-41 4 70-24-23 15 48-7Q-92-79-213-76M-186 96Q33 54 110-7L74 2l70-43 19-4q-100 109-349 141M-185 37q70-19 95-18l-18 10 46-7q-67 21-123 15M-98 196q240-40 318-159l-27 72-141 93Z"/>
    </g>
    <path d="M-138 184C60 126 150-26 105-210L339-77 194 180-37 246Z" fill="#1f3544" opacity=".65"/>
    <circle r="220" fill="url(#shade)"/>
  </g>
  <circle r="220" fill="none" stroke="var(--paper)" stroke-width="3"/>
  <circle r="226" fill="none" stroke="#81a8b3" stroke-width="2"/>`

const satellite = `
  <g transform="translate(398 158) rotate(-24)">
    <g class="satellite" stroke="var(--paper)" stroke-width="2">
      <path d="M-141-25h100v50h-100zm182 0h100v50H41z" fill="#416574"/>
      <path d="M-141-9h99m-99 18h99m83-18h100M41 9h100m-82-34v50m20 0v-50m20 0v50m20 0v-50m-180 0v50m-20 0v-50m-20 0v50m-20 0v-50" stroke-width="1"/>
      <path d="M-56 0H56M0-20v-56" stroke-width="5"/>
      <path d="M-27-61q27 44 54 0Z" fill="#c8d5ce"/>
      <circle cy="-77" r="4" fill="var(--orange)"/>
      <path d="M-29-24h58v48h-58z" fill="var(--orange)"/>
      <path d="M7-24h20v48H7zm-19 48h24l5 17h-34Z" fill="var(--ink)"/>
      <path d="M-25 24v24M25 24v29M32-36 16-16"/>
      <circle cx="-11" cy="-4" r="7" fill="var(--ink)"/>
    </g>
  </g>`

function orbit() {
  return `
    <circle cx="544" cy="251" r="52" fill="var(--orange)"/>
    <path d="M-15 310Q392-19 674 290" stroke="var(--paper)" stroke-dasharray="6 6" opacity=".7" fill="none"/>
    <g transform="translate(128 414) scale(1.32)">${earth}</g>
    ${satellite}
  `
}

function surface(g: Game) {
  const has = (id: Game['delivered'][number]) => g.delivered.includes(id)
  return `
    <g transform="translate(457 124) scale(.31)">${earth}</g>
    <path fill="#85949d" d="M0 210l42-23 26 11 41-6 69 39 51 6 62-18 23 4 62 10 104-16 62-26 20 4 40-20 38 1v190H0Z"/>
    <path fill="#526574" d="m0 229 44-40-6 20 70-13 70 41 50 5 132-12 129 1 53-33-15 22 81-40-10 18 42-14v149H0Z"/>
    <path fill="#d1cfc2" d="M0 246q84-14 197 6t258-9l185-17v160H0Z"/>
    <path fill="url(#shade)" d="M0 226l156 44-75 10 229 38-116 5-194-5zm640-26v70l-194-21Z"/>
    <path fill="var(--ink)" d="M19 289q80-24 125-3l-92-2zm321 15 138-34 87 14-108-3zM0 386v-24l46-14 50 4 47-12 124 26 121 1 66-8 45 7 41-30 30-4 31-16 39 12v58Z"/>
    <path fill="#85949d" d="m0 370 55-19 37 7zm509 1 57-34 37-18 33 10-57 7zM172 311l170-15 75 7-36 9Z"/>
    <g fill="var(--paper)" stroke="var(--ink)" stroke-width="3">
      ${has('robot') ? `<path d="M351 282v-20a39 39 0 0 1 78 0v20Z"/><path d="M348 267h84v11h-84zm20-31h39v11h-39Z" fill="var(--orange)"/>` : ''}
      ${has('solar') ? `<path d="M476 291v-31m36 31v-31"/><path d="M449 244h91l-14 28h-91Z" fill="#386178"/><path d="M441 259h90m-64-14-14 26m33-26-14 26m33-26-14 26m33-26-14 26" stroke="var(--paper)" stroke-width="2"/>` : ''}
      ${has('relay') ? `<path d="M120 259v-54h4v54"/><path d="M95 194q10 56 52 28Zm24 19 14-23"/>` : ''}
      ${has('lab') ? '<path d="M331 290v-17h15v17zm4-17v-15"/>' : ''}
      ${has('rover') ? `<path d="M122 311h65v12h-65zm11 0v-16h10m-10 6h-8"/><circle cx="134" cy="325" r="7"/><circle cx="171" cy="325" r="7"/>` : ''}
      <g id="lander">
        <path d="M217 302h20m60 0h20m-85 0 13-40h44l13 40M257 255l-6 32h32l-6-32" fill="none" stroke-width="5"/>
        <path d="M239 247h56v30h-56z" fill="var(--orange)"/>
        <path d="M246 247v-29l13-14h19l12 14v29Z"/>
        <path d="M253 220h30v10h-30zm14-16v-24m-8 8h16" fill="var(--ink)"/>
      </g>
      ${g.settled ? '<path d="M202 302v-57h-31v19h31" fill="var(--orange)"/>' : ''}
    </g>`
}

export function space(g: Game) {
  return `<defs><clipPath id="planet"><circle r="220"/></clipPath></defs>
    <rect width="640" height="386" fill="var(--ink)"/>
    <g color="var(--paper)" fill="currentColor">${stars}</g>
    ${g.projects.includes('lander') ? surface(g) : orbit()}`
}
