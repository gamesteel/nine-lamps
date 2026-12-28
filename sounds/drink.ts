export default function sound(s: Sound): void {
  s.length(0.9)
  s.loudness(-20)
  const notes = ([['D5', 'F5', 'A5', 'C6'], ['C5', 'E5', 'A5', 'D6'], ['F5', 'A5', 'C6', 'E6']] as const)[s.variant % 3]!
  notes.forEach((note, i) => s.layer(s.osc('sine', note), { at: i * 0.075, env: { attack: 0.012, decay: 0.38, sustain: 0 }, volume: 0.42, pan: i * 0.2 - 0.3 }))
  s.layer(s.hiss('white'), { env: { attack: 0.2, decay: 0.3, sustain: 0 }, filter: { kind: 'bandpass', cutoff: 3000, to: 8000, over: 0.4, q: 1.4 }, volume: 0.14 })
  s.master(s.reverb({ size: 0.45, mix: 0.25 }))
}
