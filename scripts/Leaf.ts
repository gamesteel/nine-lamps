import { blend } from '../lib/maths'
import { inSight, lightOn } from '../lib/light'

/** A big leaf on a long stalk: a roof against the rain (lib/rain.ts asks where the leaves are). */
export default class Leaf extends Behaviour {
  start() { this.visible = false }

  draw(g: Draw) {
    const { x, y } = this.centre
    if (!inSight(g, x)) return
    const wide = this.width / 2 + 0.25
    const seen = lightOn(this.game, this)
    const dark = blend('#142a52', '#2f6b45', seen), pale = blend('#2b4a86', '#8fc06a', seen)
    const sway = Math.sin(this.game.time * 1.1 + x) * 0.05
    g.path(`M ${x + 0.5} 11.1 C ${x + 0.9} 9 ${x - 0.2} ${y + 2.4} ${x} ${y + 0.1}`, dark, { line: 0.16, cap: 'round' })
    g.push(x, y, sway * 40)
    g.path(`M ${-wide} 0.42 C ${-wide * 0.8} -0.35 ${-wide * 0.3} -0.55 0 -0.42 C ${wide * 0.4} -0.62 ${wide * 0.85} -0.3 ${wide} 0.36 C ${wide * 0.7} 0.12 ${wide * 0.55} 0.3 ${wide * 0.36} 0.16 C ${wide * 0.2} 0.32 ${-wide * 0.1} 0.2 ${-wide * 0.2} 0.18 C ${-wide * 0.5} 0.34 ${-wide * 0.7} 0.1 ${-wide} 0.42 Z`, g.linear(0, -0.5, 0, 0.4, [[0, pale], [1, dark]]))
    for (const k of [-0.75, -0.45, 0.42, 0.72]) g.path(`M 0 -0.05 Q ${wide * k * 0.6} -0.35 ${wide * k} ${0.02 + Math.abs(k) * 0.12}`, pale, { line: 0.04, cap: 'round', alpha: 0.7 })
    g.pop()
  }
}
