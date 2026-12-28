export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v))
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k

/** A number from 0 to 1 that is always the same for the same i: the garden looks the same every time. */
export function chance(i: number): number {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

const STEPS = 12 // few enough shades that the card can keep every one

/** A colour between two others, k from 0 to 1. */
export function blend(from: string, to: string, k: number): string {
  const a = parseInt(from.slice(1), 16), b = parseInt(to.slice(1), 16), t = Math.round(clamp(k) * STEPS) / STEPS
  let out = 0
  for (const shift of [16, 8, 0]) out |= Math.round(mix((a >> shift) & 255, (b >> shift) & 255, t)) << shift
  return '#' + out.toString(16).padStart(6, '0')
}

/** 83.4 seconds as 1:23. */
export const clock = (seconds: number): string =>
  Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
