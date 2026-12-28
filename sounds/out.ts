export default function sound(s: Sound): void {
  s.length(1.6)
  s.loudness(-19)
  s.layer(s.fm({ from: 'A4', to: 'D4', over: 0.9 }, { ratio: 3, index: 1.4, indexTo: 0, over: 0.8 }), { env: { attack: 0.01, decay: 1.2, sustain: 0 }, volume: 0.5 })
  s.layer(s.hiss('pink'), { at: 0.1, env: { attack: 0.25, decay: 0.8, sustain: 0 }, filter: { kind: 'lowpass', cutoff: 2200, to: 300, over: 0.9 }, volume: 0.5 })
  s.master(s.reverb({ size: 0.7, mix: 0.3 }))
}
