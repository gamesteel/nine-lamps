import { BAT, COLOUR } from '../lib/numbers'
import { clamp, mix } from '../lib/maths'

/** It flies to the brightest light it sees: a lamp that has just been lit, or you. */
export default class Bat extends Behaviour {
  home: Point = { x: 0, y: 0 }
  at: Point = { x: 0, y: 0 }
  speed: Point = { x: 0, y: 0 }
  rest = 0
  hunting = false
  beat = 0

  start() {
    this.visible = false
    this.home = this.at = { ...this.centre }
  }

  update(dt: number) {
    const moth = this.find('Moth')
    if (!moth || moth.x < 55) return
    this.rest = Math.max(0, this.rest - dt)
    const goal = this.goal(moth)
    const dx = goal.x - this.at.x, dy = goal.y - this.at.y, far = Math.hypot(dx, dy) + 0.01
    const pace = BAT.speed * clamp(far / 1.5, 0.25)
    this.speed = { x: mix(this.speed.x, (dx / far) * pace, dt * 2.4), y: mix(this.speed.y, (dy / far) * pace, dt * 2.4) }
    this.at = { x: this.at.x + this.speed.x * dt, y: clamp(this.at.y + this.speed.y * dt, 0.6, 10.2) }
    this.x = this.at.x - this.width / 2
    this.y = this.at.y - this.height / 2
    this.beat += dt * (this.hunting ? 17 : 10)
    if (this.rest === 0 && this.distanceTo(moth) < 0.75 && this.game.vars.phase === 'play') {
      this.rest = BAT.rest
      this.game.emit('bitten', { x: this.at.x, y: this.at.y })
    }
  }

  goal(moth: Thing): Point {
    const t = this.game.time
    const around = (p: Point, r: number): Point => ({ x: p.x + Math.cos(t * 1.7) * r, y: p.y + Math.sin(t * 2.3) * r * 0.6 })
    const was = this.hunting
    this.hunting = false
    const lamp = this.findAll('Lamp').find((l) => l.get('flare') > 0 && this.distanceTo(l) < BAT.sees)
    if (lamp) return around(lamp.centre, 1.6)
    if (this.rest > 0) return around(this.home, 2)
    if (moth.get('glow') < BAT.ignoresBelow || moth.x < 65 || this.distanceTo(moth) > BAT.sees) return around(this.home, 2.5)
    this.hunting = true
    if (!was) this.game.sound.play('own:bat', { at: this })
    return { x: moth.centre.x, y: moth.centre.y + Math.sin(t * 5) * 0.5 }
  }

  draw(g: Draw) {
    const flap = Math.sin(this.beat)
    g.push(this.at.x, this.at.y, clamp(this.speed.x * 4, -20, 20), 0.85)
    const skin = g.linear(0, -0.6, 0, 0.6, [[0, '#4b4688'], [1, '#1b1840']])
    for (const s of [-1, 1]) {
      const tip = -0.55 * flap
      g.path(`M 0 -0.12 Q ${s * 0.5} ${tip - 0.45} ${s * 1.35} ${tip} Q ${s * 1.05} ${tip * 0.4 + 0.12} ${s * 0.92} ${tip * 0.4 + 0.42} Q ${s * 0.66} ${0.12 + tip * 0.2} ${s * 0.5} ${0.42 + tip * 0.1} Q ${s * 0.25} 0.16 0 0.3 Z`, skin)
      g.path(`M ${s * 0.04} -0.28 L ${s * 0.2} -0.62 L ${s * 0.24} -0.2 Z`, '#3a3670')
    }
    g.ellipse(0, 0, 0.22, 0.34, '#3a3670')
    const eye = this.hunting ? '#ffd23c' : '#8f8ad6'
    for (const s of [-1, 1]) g.circle(s * 0.09, -0.14, 0.05, eye, this.hunting ? { glow: { blur: 0.12, color: COLOUR.amber, alpha: 1 } } : {})
    g.pop()
  }
}
