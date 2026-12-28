export default function sound(s: Sound): void {
  s.length(0.5)
  s.loudness(-21)
  const k = 0.92 + s.rng() * 0.16
  for (const at of [0, 0.11]) s.layer(s.osc('triangle', { from: 3300 * k, to: 2300 * k, over: 0.06 }), { at, env: { attack: 0.003, decay: 0.07, sustain: 0 }, volume: 1 })
  for (const at of [0.05, 0.19, 0.33]) s.layer(s.hiss('brown'), { at, env: { attack: 0.02, decay: 0.09, sustain: 0 }, filter: { kind: 'lowpass', cutoff: 900 }, volume: 0.3 })
  s.master(s.reverb({ size: 0.35, mix: 0.15 }))
}
