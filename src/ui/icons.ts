const shapes = {
  pause: '<path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor" stroke="none"/>',
  play: '<path d="M6 3v18l14-9z" fill="currentColor" stroke="none"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  muted: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  settings: '<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  money: '<path d="M3 5h18v14H3zM3 9q4 0 4-4m10 0q0 4 4 4M3 15q4 0 4 4m10 0q0-4 4-4"/><circle cx="12" cy="12" r="2.5"/>',
  science: '<path d="M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8"/>',
  spark: '<path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5"/>',
  crew: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2Z"/>',
  fire: '<path d="M12 2c0 6-7 7-7 13a7 7 0 0 0 14 0c0-2-1-4-2-5l-2 3c1-4 0-8-3-11Z"/><path d="M12 15c-4 4-3 7 0 7s4-3 0-7Z"/>',
  launch: '<path d="M5 13q4-10 16-10 0 12-10 16Zm2-4H4L2 15l4-1m9 3v3l-6 2 1-4M6 18l-3 3"/><circle cx="15" cy="9" r="2"/>',
  tick: '<path d="m4 12 5 5L20 6"/>',
  arrow: '<path d="M3 12h17M13 5l7 7-7 7"/>',
  battery: '<path d="M14 2 4 14h7l-1 8 10-13h-7Z"/>',
  water: '<path d="M12 2Q5 11 5 15a7 7 0 0 0 14 0q0-4-7-13Z"/>',
}

export function icon(name: keyof typeof shapes) {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`
}
