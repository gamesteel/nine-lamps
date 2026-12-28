export default function sound(s: Sound): void {
  s.length(0.6)
  s.loudness(-17)
  s.layer(s.thump(95, { drop: 12, decay: 0.2 }), { volume: 0.7 })
  s.layer(s.hiss('brown'), { env: { attack: 0.002, decay: 0.12, sustain: 0 }, filter: { kind: 'lowpass', cutoff: 1500 }, volume: 0.7 })
  s.layer(s.crackle({ density: 70, grain: 0.004 }), { at: 0.03, length: 0.4, env: { attack: 0.002, decay: 0.38 }, filter: { kind: 'highpass', cutoff: 4200 }, volume: 0.45 })
}
