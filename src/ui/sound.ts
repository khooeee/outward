let audio: AudioContext | undefined

export function chime(kind: 'fire' | 'launch' | 'research' | 'success') {
  if (!window.AudioContext) return
  audio ??= new AudioContext()
  const ctx = audio
  if (ctx.state === 'suspended') void ctx.resume()
  const notes = {
    fire: [145, 88],
    launch: [175, 262, 350],
    research: [523, 698],
    success: [392, 523, 659, 784],
  }
  notes[kind].forEach((frequency, i) => {
    const oscillator = ctx.createOscillator()
    const volume = ctx.createGain()
    const start = ctx.currentTime + i * (kind === 'fire' ? .045 : .12)
    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    oscillator.connect(volume).connect(ctx.destination)
    volume.gain.setValueAtTime(.0001, start)
    volume.gain.exponentialRampToValueAtTime(.09, start + .01)
    volume.gain.exponentialRampToValueAtTime(.0001, start + .35)
    oscillator.start(start)
    oscillator.stop(start + .36)
  })
}
