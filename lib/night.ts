import { COLOUR } from './numbers'
import { chance, clamp } from './maths'
import { shining } from './light'
import { HIGH, PART, farAway, garden, house } from './painting'

const MASK = 12 // pixels in a tile of the picture that holds the light

/** Draws the sky and the garden: dark first, then once more in full colour, only where light falls. */
export function drawNight(g: Draw, game: Game, dawn: number) {
  const L = g.under, v = g.view, t = game.realTime
  L.rect(v.x - 1, v.y - 1, v.w + 2, v.h + 2, L.linear(0, Math.min(-1, v.y), 0, 10, [[0, COLOUR.skyTop], [1, COLOUR.skyLow]]))
  for (let i = 0; i < 70; i += 1) {
    const x = v.x + ((chance(i) * 30 - v.x * 0.04) % 30 + 30) % 30, y = -8 + chance(i + 99) * 15
    if (x < v.x + v.w) L.circle(x, y, 0.02 + chance(i * 3) * 0.035, COLOUR.star, { alpha: 0.35 + 0.35 * Math.sin(t * (0.6 + chance(i * 5) * 1.6) + i) })
  }
  const moon = { x: v.x + v.w * 0.74, y: 2.1 }
  L.circle(moon.x, moon.y, 4.5, L.radial(moon.x, moon.y, 4.5, [[0, '#a9bcff', 0.4], [1, '#a9bcff', 0]]), { blend: 'add' })
  L.circle(moon.x, moon.y, 0.85, L.radial(moon.x - 0.25, moon.y - 0.25, 1.2, [[0, '#fffdf0'], [1, '#cfd3c9']]))
  for (const [dx, dy, r] of [[-0.25, 0.1, 0.17], [0.25, -0.3, 0.12], [0.2, 0.35, 0.2]] as const) L.circle(moon.x + dx, moon.y + dy, r, '#b9bfc0', { alpha: 0.45 })
  L.panel('target:' + farAway(g), v.x * 0.62 - 8, -1.8, 60, 14, { slice: 0 })
  house(L, v.x * 0.62 + 14, 6.9)
  L.rect(v.x - 1, 6, v.w + 2, 5, L.linear(0, 6, 0, 11, [[0, '#6f8fd0', 0], [1, '#6f8fd0', 0.28]]))
  if (dawn > 0) L.rect(v.x - 1, 0, v.w + 2, 11, L.linear(0, 0, 0, 11, [[0, '#ff9d7a', 0], [1, '#ffc38a', 0.6]]), { alpha: dawn }) // the first light of day

  const parts = [0, 1, 2].filter((n) => (n + 1) * PART > v.x - 1 && n * PART < v.x + v.w + 1)
  const paint = (options: { tint?: Colour; alpha?: number }) => {
    for (const n of parts) L.panel('target:' + garden(g, game, n), n * PART, -1, PART, HIGH, { slice: 0, ...options })
  }
  L.rect(v.x - 1, 12.9, v.w + 2, 12, '#0b0d1c')
  paint({ tint: COLOUR.night })
  const { width } = game.levelSize
  const light = g.target('light', width * MASK, HIGH * MASK, { crisp: false })
  light.clear()
  light.push(0, MASK, 0, MASK)
  for (const s of shining(game)) light.circle(s.x, s.y, s.r, light.radial(s.x, s.y, s.r, [[0, '#ffffff', s.power], [0.45, '#ffffff', s.power * 0.8], [1, '#ffffff', 0]]))
  if (dawn > 0) light.rect(0, -1, width, HIGH, '#ffffff', { alpha: clamp(dawn) })
  light.pop()
  L.mask('target:light', 0, -1, width, HIGH)
  paint({ tint: '#fff0d4' })
  L.mask(null)
}

/** Specks that drift in the air, and the dark round the edge that closes in as the light goes: `dark` runs from -1, at the end, to 1. */
export function drawAir(g: Draw, game: Game, dark: number) {
  const v = g.view, t = game.realTime
  const specks = new Float32Array(40 * 4)
  for (let i = 0; i < 40; i += 1) {
    const x = v.x + (((chance(i) * 26 + t * (0.1 + chance(i * 3) * 0.2) - v.x) % 26) + 26) % 26
    const y = 1 + chance(i * 7) * 9 + Math.sin(t * 0.5 + i) * 0.4
    specks.set([x, y, 0.02 + chance(i * 9) * 0.025, 0.15 + 0.3 * Math.max(0, Math.sin(t * 0.9 + i * 2))], i * 4)
  }
  g.circles(specks, { fields: ['x', 'y', 'r', 'alpha'], color: 0xffe7b0 })
  const S = g.screen, far = Math.hypot(g.width, g.height) / 2, near = 0.45 - Math.round(dark * 12) / 48
  S.rect(0, 0, g.width, g.height, S.radial(g.width / 2, g.height / 2, far, [[near, '#050716', 0], [1, '#050716', 0.62 + dark * 0.33]]))
}
