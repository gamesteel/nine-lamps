import { COLOUR, RAIN } from './numbers'
import { mix } from './maths'

const GROUND = 11

/** The shower over the middle of the garden. Leaves, hedges and lamps' roofs stop the drops. */
export class Rain {
  x = new Float32Array(RAIN.drops)
  y = new Float32Array(RAIN.drops)
  end = new Float32Array(RAIN.drops) // the height at which each drop lands

  start(game: Game) {
    for (let i = 0; i < RAIN.drops; i += 1) {
      this.fall(game, i)
      this.y[i] = mix(-1, this.end[i], game.random())
    }
  }

  /** Lets a drop fall again from the clouds, and works out what it will land on. */
  fall(game: Game, i: number) {
    const x = mix(RAIN.from, RAIN.to, game.random())
    let end = GROUND
    for (const roof of [...game.findAll('Leaf'), ...game.findAll('Lamp')]) {
      if (x > roof.x - 0.1 && x < roof.x + roof.width + 0.1) end = Math.min(end, roof.centre.y - 0.3)
    }
    for (let row = 0; row < GROUND; row += 1) if (game.tileAt(Math.floor(x), row).name === 'Hedge') { end = Math.min(end, row); break }
    this.x[i] = x
    this.y[i] = -1 - game.random() * 3
    this.end[i] = end
  }

  /** Moves the drops; says how many of them hit the moth. */
  update(game: Game, moth: Thing, dt: number): number {
    let hits = 0
    const { x, y } = moth.centre
    for (let i = 0; i < RAIN.drops; i += 1) {
      this.y[i] += RAIN.speed * dt * (0.85 + (i % 7) * 0.05)
      if (Math.hypot(this.x[i] - x, this.y[i] - y) < 0.42) {
        hits += 1
        game.burst(this.x[i], this.y[i], { count: 5, color: '#d8e6ff', speed: 2.2, life: 0.35, size: 0.06 })
        this.fall(game, i)
      } else if (this.y[i] > this.end[i]) {
        if (i % 3 === 0) game.burst(this.x[i], this.end[i], { count: 3, color: '#9fb8ff', speed: 1.6, life: 0.25, size: 0.045, angle: -90, spread: 120 })
        this.fall(game, i)
      }
    }
    return hits
  }

  draw(g: Draw) {
    const lines = new Float32Array(RAIN.drops * 4)
    for (let i = 0; i < RAIN.drops; i += 1) lines.set([this.x[i], this.y[i] - 0.55, this.x[i], this.y[i]], i * 4)
    g.lines(lines, { color: COLOUR.star, alpha: 0.5, width: 0.035 })
  }
}
