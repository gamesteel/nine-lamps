export default function sound(s: Sound): void {
  s.length(1.9)
  s.loudness(-17)
  // The flame catches.
  s.layer(s.hiss('pink'), { env: { attack: 0.05, decay: 0.35, sustain: 0 }, filter: { kind: 'bandpass', cutoff: 500, to: 2400, over: 0.25, q: 0.9 }, volume: 0.6 })
  // Warm glass: a fifth, then the octave above.
  s.layer(s.fm('A4', { ratio: 3, index: 1.6, indexTo: 0.1, over: 0.9 }), { at: 0.09, env: { attack: 0.004, decay: 1.4, sustain: 0 }, volume: 0.5 })
  s.layer(s.fm('E5', { ratio: 3, index: 1.2, indexTo: 0.1, over: 0.8 }), { at: 0.2, env: { attack: 0.004, decay: 1.3, sustain: 0 }, volume: 0.42, pan: -0.2 })
  s.layer(s.fm('A5', { ratio: 2, index: 1, indexTo: 0, over: 0.7 }), { at: 0.32, env: { attack: 0.004, decay: 1.2, sustain: 0 }, volume: 0.34, pan: 0.2 })
  s.master(s.reverb({ size: 0.6, mix: 0.28 }))
}
