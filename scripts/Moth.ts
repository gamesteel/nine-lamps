import { COLOUR, MOTH } from '../lib/numbers'
import { clamp, mix } from '../lib/maths'

/** You. The property `glow` is the light it carries. */
export default class Moth extends Behaviour {
  beat = 0 // where the wings are
  tilt = 0
  hurt = 0
  byPointer = false
  seen: Point = { x: -1, y: -1 } // where the mouse was

  start() {
    this.visible = false
    this.set('glow', MOTH.startLight)
  }

  update(dt: number) {
    const { phase } = this.game.vars, t = this.game.time
    // At the end it dances.
    const way = phase === 'play' ? this.wish() : phase === 'end' ? { x: Math.cos(t * 1.6) * 0.6, y: Math.sin(t * 3.2) * 0.45 } : { x: 0, y: 0 }
    const follow = Math.min(1, dt * MOTH.grip)
    this.vx += (way.x * MOTH.speed - this.vx) * follow
    this.vy += (way.y * MOTH.speed - this.vy) * follow
    // Light drunk from a flower comes in over half a second.
    const sip = Math.min(this.get('gain'), dt * 1.4)
    this.set('gain', this.get('gain') - sip)
    this.set('glow', clamp(this.get('glow') + sip))
    this.hurt = Math.max(0, this.hurt - dt)
    this.tilt = mix(this.tilt, this.vx * 5, 0.12)
    this.beat += dt * (13 + Math.hypot(this.vx, this.vy) * 3)
  }

  onEvent(name: string) { if (name === 'bitten') this.hurt = 0.5 }

  /** Where the player wants to go: the keys or a pad's stick, else toward the mouse or the finger. */
  wish(): Point {
    const { input, prefs, camera } = this.game
    const stick = input.stick('left')
    const x = Number(input.held('right')) - Number(input.held('left')) + stick.x
    const y = Number(input.held('down')) - Number(input.held('up')) + stick.y
    if (x !== 0 || y !== 0) {
      this.byPointer = false
      const long = Math.max(1, Math.hypot(x, y))
      return { x: x / long, y: y / long }
    }
    // On the screen, in pixels: the finger, or the mouse once it has moved.
    const finger = input.touches[0], at = finger ?? input.screen
    if (!at || (prefs.touch && !finger)) return { x: 0, y: 0 }
    if (finger || at.x !== this.seen.x || at.y !== this.seen.y) this.byPointer = this.seen.x >= 0
    this.seen = { x: at.x, y: at.y }
    if (!this.byPointer) return { x: 0, y: 0 }
    const { view } = camera, { width, height } = this.game.screen
    // A finger hides what is under it, so the moth stays a little above.
    const dx = view.x + (at.x / width) * view.w - this.centre.x
    const dy = view.y + (at.y / height) * view.h - (finger ? 1.3 : 0) - this.centre.y
    const far = Math.hypot(dx, dy)
    if (far < 0.12) return { x: 0, y: 0 }
    const pace = clamp(far / 1.4)
    return { x: (dx / far) * pace, y: (dy / far) * pace }
  }

  draw(g: Draw) {
    const glow = this.get('glow')
    const { x, y } = this.centre
    const bob = Math.sin(this.beat * 0.23) * 0.07
    const r = 0.55 + glow * 0.9
    g.circle(x, y + bob, r, g.radial(x, y + bob, r, [[0, COLOUR.light, 0.35 + glow * 0.4], [1, COLOUR.amber, 0]]), { blend: 'add' })
    g.push(x, y + bob, this.tilt, 0.62)
    const open = 0.62 + 0.38 * Math.sin(this.beat) // the wings, seen from the side as they beat
    for (const side of [-1, 1]) {
      const w = side * open
      const upper = `M 0 -0.1 C ${w * 0.4} -1.05 ${w * 1.35} -1.1 ${w * 1.3} -0.55 C ${w * 1.25} -0.15 ${w * 0.6} 0.1 0 0.1 Z`
      const lower = `M 0 0 C ${w * 0.7} 0 ${w * 1.05} 0.35 ${w * 0.75} 0.75 C ${w * 0.5} 0.95 ${w * 0.15} 0.6 0 0.25 Z`
      g.path(lower, g.linear(0, 0, w, 0.8, [[0, '#fff0cf'], [1, '#c98d5a']]))
      g.path(upper, g.linear(0, 0, w * 1.2, -0.9, [[0, '#fff8e6'], [0.7, '#f1c98d'], [1, '#a9683f']]))
      g.circle(w * 0.86, -0.62, 0.15, '#7c4630', { alpha: 0.85 })
      g.circle(w * 0.86, -0.62, 0.07, '#ffe9b8')
      g.path(`M ${side * 0.05} -0.42 Q ${side * 0.15} -0.85 ${side * 0.42} -0.98`, '#f7ddb0', { line: 0.045, cap: 'round' })
    }
    g.ellipse(0, 0.08, 0.13, 0.46, g.linear(0, -0.4, 0, 0.5, [[0, '#fff3d6'], [1, '#d59a5e']]))
    g.circle(0, -0.36, 0.13, this.hurt > 0 ? '#ff9c9c' : '#fff3d6')
    g.pop()
  }
}
