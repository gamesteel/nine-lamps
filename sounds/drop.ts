export default function sound(s: Sound): void {
  s.length(0.22)
  s.loudness(-24)
  const k = 0.85 + s.rng() * 0.3
  s.layer(s.osc('sine', { from: 900 * k, to: 1700 * k, over: 0.04 }), { env: { attack: 0.001, decay: 0.05, sustain: 0 }, volume: 0.5 })
  s.layer(s.hiss('white'), { at: 0.015, env: { attack: 0.004, decay: 0.16, sustain: 0 }, filter: { kind: 'highpass', cutoff: 3800 * k }, volume: 0.35 })
}
