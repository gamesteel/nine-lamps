import { chance, mix } from './maths'

/** The garden is painted once, in daylight colours, into pictures that last. The night is laid over it while drawing. */
export const PART = 32 // each picture is this many tiles wide
export const HIGH = 14 // and this many high, from one tile above the level
const SHARP = 72 // its pixels in a tile

const LEAF = 24
const GREENS = [0x1f4d3a, 0x2c6645, 0x3f7f4c, 0x5a9a55, 0x86b866, 0xb4cf7a]

export const groundAt = (x: number): number => 11 + noise(x * 0.23, 4) * 0.16

/** Paints part n if it is not there yet (or was lost), and gives its picture's name. */
export function garden(g: Draw, game: Game, n: number): string {
  const name = 'garden' + String(n)
  const leaf = g.target('leaf', LEAF, LEAF, { crisp: false })
  if (leaf.fresh) leaf.path('M 12 23 C 3 17 4 7 12 1 C 20 7 21 17 12 23 Z', leaf.linear(4, 0, 20, 0, [[0, '#ffffff'], [0.5, '#d2d2d2'], [1, '#9a9a9a']]))
  const t = g.target(name, PART * SHARP, HIGH * SHARP, { crisp: false })
  if (!t.fresh) return name
  t.clear()
  t.push(-n * PART * SHARP, SHARP, 0, SHARP)
  const from = n * PART - 2, to = (n + 1) * PART + 2
  backHedge(t, from, to)
  for (let col = Math.max(0, from); col < Math.min(96, to); col += 1) {
    for (let row = 0; row < 11; row += 1) {
      const kind = game.tileAt(col, row).name
      if (kind === 'Wall') stone(t, col, row)
      if (kind === 'Hedge') leaves(t, col + 0.5, row + 0.5, 0.8, 0.75, 46, col * 31 + row * 7, 1)
    }
  }
  ground(t, from, to)
  t.pop()
  return name
}

/** A heap of leaves, dark ones first, light ones on top and to the left. */
function leaves(t: Layer, x: number, y: number, rx: number, ry: number, count: number, seed: number, bright: number) {
  const items = new Float32Array(count * 5)
  for (let i = 0; i < count; i += 1) {
    const a = chance(seed + i * 3) * Math.PI * 2, r = Math.sqrt(chance(seed + i * 5 + 1)) * (1 - 0.25 * (i / count))
    const lx = Math.cos(a) * r, ly = Math.sin(a) * r
    const tone = Math.floor(mix(0, 4.2, i / count) * bright + (lx + ly < -0.4 ? 1 : 0))
    items.set([x + lx * rx, y + ly * ry, chance(seed + i * 7) * 360, mix(0.3, 0.5, chance(seed + i)) / LEAF, GREENS[Math.min(5, tone)]!], i * 5)
  }
  t.sprites('target:leaf', items, { fields: ['x', 'y', 'rotation', 'scale', 'tint'] })
}

/** The tall hedge behind everything. */
function backHedge(t: Layer, from: number, to: number) {
  const top = (x: number): number => 8.3 + noise(x * 0.13, 9) * 1.3 + noise(x * 0.5, 2) * 0.35
  const line: number[] = []
  for (let x = from; x <= to; x += 0.5) line.push(x, top(x) + 0.35)
  t.poly([...line, to, 12, from, 12], t.linear(0, 7, 0, 11, [[0, '#24523f'], [1, '#123026']]))
  for (let x = Math.floor(from); x <= to; x += 0.45) {
    const y = top(x)
    leaves(t, x, y + 0.5, 0.55, 0.6, 16, Math.round(x * 100), 0.55)
    if (chance(x * 9) > 0.62) leaves(t, x, y + 1.6, 0.6, 0.7, 12, Math.round(x * 100) + 50, 0.4)
  }
}

function stone(t: Layer, col: number, row: number) {
  t.rect(col - 0.02, row - 0.02, 1.04, 1.04, '#3a3833')
  for (let i = 0; i < 4; i += 1) {
    const shift = (row * 2 + (i >> 1)) % 2 === 0 ? 0 : 0.25
    const x = col + (i % 2) * 0.5 + shift * 0.5, y = row + (i >> 1) * 0.5
    const tone = chance(col * 17 + row * 31 + i)
    const pale = tone > 0.66 ? '#b3a68c' : tone > 0.33 ? '#9c9280' : '#8a8478'
    t.roundRect(x + 0.03, y + 0.03, 0.44 + shift * 0.1, 0.43, 0.08, t.linear(0, y, 0, y + 0.5, [[0, pale], [1, '#5f5a50']]))
  }
  if (chance(col * 3 + row * 13) > 0.45) leaves(t, col + 0.5, row + 0.2, 0.55, 0.35, 14, col * 11 + row * 5, 0.9)
}

function ground(t: Layer, from: number, to: number) {
  const top: number[] = []
  for (let x = from; x <= to; x += 0.25) top.push(x, groundAt(x) + 0.12)
  t.poly([...top, to, 14, from, 14], t.linear(0, 11, 0, 13, [[0, '#4d3b2a'], [0.35, '#33271f'], [1, '#1d1714']]))
  for (let i = 0; i < (to - from) * 2; i += 1) {
    const x = from + i / 2 + chance(i + from) * 0.4
    t.ellipse(x, 11.75 + chance(i * 3 + from) * 1.1, 0.08 + chance(i) * 0.1, 0.06, '#6f604f', { alpha: 0.6 })
  }
  // Grass, blade by blade, the far ones darker.
  for (const [count, tall, colour] of [[16, 0.75, 0x2c5a3a], [14, 0.6, 0x47803f], [9, 0.45, 0x8db35a]] as const) {
    const blades = new Float32Array(Math.floor((to - from) * count) * 4)
    for (let i = 0; i < blades.length / 4; i += 1) {
      const x = from + (i + chance(i * 7 + tall)) / count
      const y = groundAt(x) + 0.2
      const lean = (chance(i * 13 + from) - 0.5) * 0.45
      blades.set([x, y, x + lean, y - tall * (0.35 + 0.65 * chance(i * 5 + from))], i * 4)
    }
    t.lines(blades, { color: '#' + colour.toString(16).padStart(6, '0'), width: 0.055 })
  }
  for (let x = from; x < to; x += 1.7) small(t, x + chance(x) * 1.2, Math.round(x * 10))
}

/** A daisy, a mushroom or a fern: what grows between the big flowers. */
function small(t: Layer, x: number, seed: number) {
  const y = groundAt(x) + 0.12, kind = chance(seed)
  if (kind < 0.4) {
    const high = 0.4 + chance(seed + 1) * 0.35
    t.path(`M ${x} ${y} Q ${x + 0.1} ${y - high * 0.5} ${x} ${y - high}`, '#5c8a4a', { line: 0.04 })
    for (let i = 0; i < 7; i += 1) t.ellipse(x + Math.cos(i * 0.9) * 0.1, y - high + Math.sin(i * 0.9) * 0.1, 0.08, 0.04, chance(seed + 2) > 0.5 ? '#f6f1e2' : '#f2c9a0', { rotation: i * 51.4 })
    t.circle(x, y - high, 0.055, '#f0b63e')
  } else if (kind < 0.65) {
    for (const [dx, s] of [[0, 1], [0.27, 0.65]] as const) {
      t.path(`M ${x + dx - 0.05 * s} ${y} L ${x + dx - 0.035 * s} ${y - 0.3 * s} L ${x + dx + 0.035 * s} ${y - 0.3 * s} L ${x + dx + 0.05 * s} ${y} Z`, '#eadfc8')
      t.path(`M ${x + dx - 0.2 * s} ${y - 0.27 * s} Q ${x + dx - 0.17 * s} ${y - 0.52 * s} ${x + dx} ${y - 0.52 * s} Q ${x + dx + 0.17 * s} ${y - 0.52 * s} ${x + dx + 0.2 * s} ${y - 0.27 * s} Z`, '#b8573f')
      t.circle(x + dx - 0.06 * s, y - 0.4 * s, 0.03, '#f7e6cf')
    }
  } else {
    for (let i = -3; i <= 3; i += 1) t.path(`M ${x} ${y} Q ${x + i * 0.1} ${y - 0.55} ${x + i * 0.25} ${y - 0.6 + Math.abs(i) * 0.12}`, i % 2 ? '#4f8a4a' : '#79a857', { line: 0.06, cap: 'round' })
  }
}

/** The far side of the garden: two rows of trees. */
export function farAway(g: Draw): string {
  const t = g.target('far', 2400, 560, { crisp: false })
  if (!t.fresh) return 'far'
  t.clear()
  t.push(0, 0, 0, 40) // sixty tiles by fourteen
  for (const [base, tall, colour, seed] of [[9.4, 3.4, '#273f7c', 3], [10.6, 3, '#1b2d62', 8]] as const) {
    const line: number[] = []
    for (let x = -1; x <= 61; x += 0.2) line.push(x, base - tall * (0.35 + 0.35 * noise(x * 0.16, seed) + 0.1 * noise(x * 0.9, seed) + 0.05 * noise(x * 3, seed)))
    t.poly([...line, 61, 14, -1, 14], t.linear(0, base - tall, 0, 13, [[0, colour], [1, '#16244f']]))
  }
  t.pop()
  return 'far'
}

/** The house behind the garden, with two windows awake. Their light is a circle that runs out to nothing. */
export function house(t: Layer, x: number, y: number) {
  t.rect(x, y - 2.6, 4.2, 8, '#1d2f66')
  t.poly([x - 0.5, y - 2.5, x + 1, y - 4.3, x + 3.6, y - 4.3, x + 4.7, y - 2.5], '#17265a')
  t.rect(x + 3, y - 5, 0.5, 1.2, '#17265a')
  for (const [wx, wy] of [[0.7, -1.9], [2.7, -1.9]] as const) {
    const mx = x + wx + 0.35, my = y + wy + 0.475
    t.circle(mx, my, 1.7, t.radial(mx, my, 1.7, [[0, '#ffb04a', 0.5], [0.4, '#ffb04a', 0.2], [1, '#ffb04a', 0]]), { blend: 'add' })
    t.rect(x + wx, y + wy, 0.7, 0.95, '#ffcf7d')
    t.line(x + wx + 0.35, y + wy, x + wx + 0.35, y + wy + 0.95, '#1d2f66', { width: 0.06 })
    t.line(x + wx, y + wy + 0.45, x + wx + 0.7, y + wy + 0.45, '#1d2f66', { width: 0.06 })
  }
}
