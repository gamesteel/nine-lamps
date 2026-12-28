export default function sound(s: Sound): void {
  s.length(4.6)
  s.loudness(-16)
  const bells = ['D4', 'A4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'F#6'] as const
  bells.forEach((note, i) => s.layer(s.fm(note, { ratio: 3, index: 1.5, indexTo: 0.1, over: 1 }), { at: i * 0.17, env: { attack: 0.004, decay: 2.4, sustain: 0 }, volume: 0.4, pan: (i % 3) * 0.3 - 0.3 }))
  s.layer(s.hiss('white'), { env: { attack: 1.3, decay: 1.8, sustain: 0 }, filter: { kind: 'bandpass', cutoff: 1500, to: 9000, over: 1.6, q: 1 }, volume: 0.12 })
  s.master(s.reverb({ size: 0.8, mix: 0.35 }))
}
