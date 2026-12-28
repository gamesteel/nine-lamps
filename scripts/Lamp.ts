import { BAT, COLOUR, LAMP } from '../lib/numbers'
import { blend } from '../lib/maths'
import { inSight, lightOn } from '../lib/light'

/** An old lamp. Dark until the moth brings it light; then it shines for the rest of the game. */
export default class Lamp extends Behaviour {
  asked = false // it has already said that the light is too weak

  start() {
    this.visible = false
    this.every(0.1, 'feel')
  }

  update(dt: number) {
    const flare = this.get('flare')
    if (flare <= 0) return
    this.set('flare', Math.max(0, flare - dt / BAT.lampDraws))
    this.set('glow', Math.min(1, this.get('glow') + dt * 1.2))
  }

  /** Is the moth here, and does it bring enough light? */
  feel() {
    const moth = this.find('Moth')
    if (!moth || this.get('lit') || this.game.vars.phase !== 'play') return
    if (this.distanceTo(moth) > LAMP.reach) { this.asked = false; return }
    if (moth.get('glow') >= LAMP.needs) return this.lightUp(moth)
    if (!this.asked) this.game.emit('weak')
    this.asked = true
  }

  lightUp(moth: Thing) {
    moth.set('glow', moth.get('glow') - LAMP.costs)
    this.set('lit', 1)
    this.set('flare', 1)
    this.game.burst(this.centre.x, this.centre.y, { count: 36, color: COLOUR.light, to: COLOUR.amber, speed: 4, life: 1.1, size: 0.09, blend: 'add', drag: 2 })
    this.game.sound.play('own:lamp', { at: this })
    this.game.emit('lamp', { x: this.centre.x, y: this.centre.y })
  }

  draw(g: Draw) {
    const { x, y } = this.centre
    if (!inSight(g, x)) return
    const glow = this.get('glow')
    const t = this.game.realTime
    const seen = lightOn(this.game, this, glow)
    const iron = blend('#141a3c', '#5d5346', seen)
    const edge = blend('#2c3a74', '#c9a56a', seen)
    // The post, down to the ground.
    g.rect(x - 0.07, y + 0.6, 0.14, 11 - y - 0.4, g.linear(x - 0.07, 0, x + 0.07, 0, [[0, edge], [0.5, iron]]))
    g.path(`M ${x - 0.3} 11.15 Q ${x - 0.08} 10.9 ${x - 0.07} 10.3 L ${x + 0.07} 10.3 Q ${x + 0.08} 10.9 ${x + 0.3} 11.15 Z`, iron)
    g.path(`M ${x - 0.32} ${y + 0.95} Q ${x} ${y + 0.55} ${x + 0.32} ${y + 0.95}`, iron, { line: 0.07, cap: 'round' })
    if (glow > 0) {
      const r = 3.1 * glow * (1 + 0.03 * noise(t * 2, this.id))
      g.circle(x, y, r, g.radial(x, y, r, [[0, COLOUR.light, 0.75], [0.25, COLOUR.amber, 0.3], [1, COLOUR.amber, 0]]), { blend: 'add' })
    }
    // The glass, its bars and its roof.
    const glass = glow > 0 ? blend('#4a5290', '#fff0bd', glow) : blend('#27336b', '#8c8468', seen)
    g.path(`M ${x - 0.34} ${y - 0.42} L ${x + 0.34} ${y - 0.42} L ${x + 0.22} ${y + 0.5} L ${x - 0.22} ${y + 0.5} Z`, glass)
    // An ember waits in a dark lamp, so that it can be found.
    if (glow <= 0) g.circle(x, y + 0.12, 0.09 + 0.03 * Math.sin(t * 2.4 + x), COLOUR.amber, { alpha: 0.55 + 0.3 * Math.sin(t * 2.4 + x), glow: { blur: 0.25, color: COLOUR.amber, alpha: 0.8 } })
    for (const [top, foot] of [[-0.34, -0.22], [0, 0], [0.34, 0.22]] as const) g.line(x + top, y - 0.42, x + foot, y + 0.5, iron, { width: 0.055 })
    g.path(`M ${x - 0.46} ${y - 0.4} Q ${x - 0.2} ${y - 0.6} ${x - 0.1} ${y - 0.82} L ${x + 0.1} ${y - 0.82} Q ${x + 0.2} ${y - 0.6} ${x + 0.46} ${y - 0.4} Z`, g.linear(x - 0.4, 0, x + 0.4, 0, [[0, edge], [0.6, iron]]))
    g.circle(x, y - 0.9, 0.08, edge)
    g.roundRect(x - 0.28, y + 0.48, 0.56, 0.12, 0.04, iron)
  }
}
