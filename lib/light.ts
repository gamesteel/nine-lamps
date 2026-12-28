import { FLOWER, LAMP, MOTH } from './numbers'
import { clamp } from './maths'

export interface Shine { x: number; y: number; r: number; power: number }

/** Everything that gives light now. A thing shines by its property `glow`. */
export function shining(game: Game): Shine[] {
  const all: Shine[] = []
  const moth = game.find('Moth')
  if (moth) {
    const glow = moth.get('glow')
    all.push({ ...moth.centre, r: MOTH.sight[0] + MOTH.sight[1] * glow, power: 0.45 + 0.55 * glow })
  }
  for (const lamp of game.findAll('Lamp')) {
    const glow = lamp.get('glow')
    if (glow > 0) all.push({ ...lamp.centre, r: LAMP.shine * glow, power: clamp(glow) })
  }
  for (const flower of game.findAll('Flower')) {
    const glow = flower.get('glow')
    if (glow > 0.05) all.push({ ...flower.centre, r: FLOWER.reach * 1.5 * glow, power: 0.7 * glow })
  }
  return all
}

/** How much light falls on a thing, 0 to 1: its own, or the moth's when it is near. The thing takes its colour from it. */
export function lightOn(game: Game, thing: Thing, own = 0): number {
  const moth = game.find('Moth')
  if (!moth) return own
  const glow = moth.get('glow'), reach = MOTH.sight[0] + MOTH.sight[1] * glow
  return Math.max(own, (0.45 + 0.55 * glow) * clamp(1.25 * (1 - thing.distanceTo(moth) / reach)))
}

/** False for what the camera does not see: that need not be drawn. */
export const inSight = (g: Draw, x: number): boolean => x > g.view.x - 4 && x < g.view.x + g.view.w + 4
