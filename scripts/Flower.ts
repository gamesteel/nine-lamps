import { COLOUR, FLOWER } from '../lib/numbers'
import { blend, clamp } from '../lib/maths'
import { inSight, lightOn } from '../lib/light'

/** A night flower. The moth drinks its light; it closes, and opens again after a while. */
export default class Flower extends Behaviour {
  empty = 0 // seconds until it opens again

  start() {
    this.visible = false
    this.every(0.1, 'feel')
  }

  update(dt: number) {
    if (this.empty === 0 && this.get('glow') === 1) return
    this.empty = Math.max(0, this.empty - dt)
    this.set('glow', clamp(this.get('glow') + (this.empty > 0 ? -2 : 0.7) * dt))
  }

  /** Does the moth drink? */
  feel() {
    const moth = this.find('Moth')
    if (!moth || this.get('glow') < 0.98 || moth.get('gain') > 0 || this.game.vars.phase !== 'play') return
    if (this.distanceTo(moth) > FLOWER.reach || moth.get('glow') > 0.95) return
    this.game.vars.drunk = Number(this.game.vars.drunk ?? 0) + 1
    moth.set('gain', FLOWER.gives)
    this.empty = FLOWER.opensAgain
    this.game.burst(this.centre.x, this.centre.y, { count: 22, color: COLOUR.petal, to: COLOUR.light, speed: 2.6, life: 0.9, size: 0.08, blend: 'add', drag: 2 })
    this.game.sound.play('own:drink', { at: this })
  }

  draw(g: Draw) {
    const { x, y } = this.centre
    if (!inSight(g, x)) return
    const open = this.get('glow')
    const t = this.game.time
    const seen = lightOn(this.game, this, open * 0.6)
    const sway = Math.sin(t * 1.3 + x) * 0.08
    const stem = blend('#1c3158', '#5c8a4a', seen)
    g.path(`M ${x - 0.25} 11.1 C ${x - 0.35} 10 ${x + 0.25} ${y + 1.2} ${x + sway} ${y + 0.1}`, stem, { line: 0.09, cap: 'round' })
    g.path(`M ${x - 0.16} 10.3 Q ${x - 0.9} 10.1 ${x - 1.05} 9.4 Q ${x - 0.35} 9.5 ${x - 0.16} 10.3 Z`, stem)
    g.path(`M ${x - 0.02} 9.95 Q ${x + 0.6} 9.8 ${x + 0.85} 9.15 Q ${x + 0.15} 9.3 ${x - 0.02} 9.95 Z`, stem)
    const r = 1.5 * open + 0.05 * Math.sin(t * 2 + x)
    if (open > 0.05) g.circle(x, y, r, g.radial(x, y, r, [[0, COLOUR.petal, 0.6], [1, '#c86bff', 0]]), { blend: 'add' })
    g.push(x + sway, y, sway * 60, 0.62)
    const tip = blend(blend('#39407f', '#a58aa0', seen), '#ff9ad6', open)
    const base = blend(blend('#4a5596', '#c9b0bd', seen), '#fff0fa', open)
    // Seven petals; closed, they fold up into a bud.
    for (let i = -3; i <= 3; i += 1) {
      const turn = i * (7 + 19 * open)
      g.push(0, 0.1, turn)
      g.path(`M 0 0 C -0.34 -0.35 -0.24 -0.95 0 ${-0.95 - 0.12 * open} C 0.24 -0.95 0.34 -0.35 0 0 Z`, g.linear(0, 0, 0, -1, [[0, base], [1, tip]]))
      g.pop()
    }
    g.path('M -0.22 0.02 Q 0 0.34 0.22 0.02 Q 0 -0.12 -0.22 0.02 Z', stem)
    if (open > 0.3) for (const i of [-1, 0, 1]) g.circle(i * 0.16, -0.62 - 0.1 * (1 - Math.abs(i)), 0.06, '#fff6c8', { alpha: open })
    g.pop()
  }
}
