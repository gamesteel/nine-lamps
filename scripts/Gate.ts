import { blend } from '../lib/maths'
import { inSight, lightOn } from '../lib/light'

/** An iron gate between two parts of the garden. It rises when every lamp before it is lit. */
export default class Gate extends Behaviour {
  up = 0 // 0 closed, 1 open

  start() { this.visible = false }

  onEvent(name: string) {
    if (name !== 'lamp' || !this.solid) return
    if (this.findAll('Lamp').some((lamp) => lamp.x < this.x && !lamp.get('lit'))) return
    this.solid = false
    this.tween({ up: 1 }, 1.8, { ease: 'inOutQuad' })
    this.game.sound.play('own:gate', { at: this })
    this.game.emit('gate', { x: this.centre.x })
  }

  draw(g: Draw) {
    const { x } = this.centre
    if (this.up >= 1 || !inSight(g, x)) return
    const seen = lightOn(this.game, this)
    const iron = blend('#1a2250', '#8f7a58', seen)
    const low = this.y + this.height * (1 - this.up)
    g.clip(x - 1.2, this.y, 2.4, this.height)
    for (let i = -2; i <= 2; i += 1) {
      const bar = x + i * 0.24
      g.line(bar, this.y - 0.2, bar, low - 0.25, iron, { width: 0.075 })
      g.path(`M ${bar - 0.08} ${low - 0.27} L ${bar} ${low} L ${bar + 0.08} ${low - 0.27} Z`, iron)
    }
    for (const k of [0.16, 0.5, 0.84]) g.line(x - 0.55, this.y + (low - this.y) * k, x + 0.55, this.y + (low - this.y) * k, iron, { width: 0.09 })
    g.clip(null)
  }
}
