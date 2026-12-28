export default function sound(s: Sound): void {
  s.length(2.3)
  s.loudness(-20)
  // The chain, link by link, then the stop.
  for (let i = 0; i < 9; i += 1) s.layer(s.modal('metal', 620 + (i % 3) * 90, { hardness: 0.55, position: 0.2 + s.rng() * 0.3, decay: 0.12 }), { at: i * 0.18, volume: 0.28, pan: s.rng() * 0.4 - 0.2 })
  s.layer(s.hiss('brown'), { length: 1.7, env: { attack: 0.1, decay: 1.6, sustain: 0.6 }, filter: { kind: 'bandpass', cutoff: 420, q: 1.2 }, volume: 0.4 })
  s.layer(s.modal('metal', 180, { hardness: 0.4, position: 0.3, decay: 0.7 }), { at: 1.72, volume: 0.7 })
  s.layer(s.thump(70, { drop: 8, decay: 0.25 }), { at: 1.72, volume: 0.6 })
  s.master(s.reverb({ size: 0.55, mix: 0.2 }))
}
