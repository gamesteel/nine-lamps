import { BAT, MOTH, RAIN } from '../lib/numbers'
import { clamp, mix } from '../lib/maths'
import { drawAir, drawNight } from '../lib/night'
import { Rain } from '../lib/rain'
import { drawPlay, drawScreens, placeScreens, settings, showScreen } from '../lib/screens'

type Hint = 'hint_lamp' | 'hint_flower' | 'hint_weak' | 'hint_gate' | 'hint_rain' | 'hint_bat' | 'hint_out'

/** The game: its three moments (title, play, end), the light that fades, the rain, the camera and the music. */
export default class NineLamps extends GameScript {
  rain = new Rain()
  time = 0
  best = 0
  record = false
  home: Point = { x: 3, y: 6.9 } // where you begin again
  view: Point = { x: 9, y: 6 }
  dawn = 0 // how far the whole garden is lit, at the end
  hint: Hint | '' = ''
  hintLeft = 0
  told: string[] = []
  raining = 0

  start() {
    const { game } = this
    game.vars.phase = 'title'
    this.best = Number(game.load('best') ?? 0)
    this.rain.start(game)
    placeScreens(game)
    game.sound.bus('rain', { volume: 0 })
    game.sound.loop('own:rain', { bus: 'rain' })
    // "Play again" begins at once; only the first time shows the title.
    if (game.load('again') === true) {
      game.save('again', false)
      this.begin()
    } else showScreen(game, 'title')
  }

  begin() {
    this.game.vars.phase = 'play'
    showScreen(this.game, null)
    this.game.music.play('own:night', { fade: 2, layers: { bells: 0, pulse: 0 } })
    this.say('hint_lamp')
  }

  onScreen(width: number, height: number) {
    // A wide screen shows the garden's height; a phone held upright shows less of its length, and more sky.
    this.game.camera.zoom(width >= height ? 1.27 : 0.78)
    this.game.ui.design(width >= height ? 480 : 250, width >= height ? 270 : 444)
  }

  update(dt: number) {
    const { game } = this
    const moth = game.find('Moth')
    if (!moth) return
    settings(game, game.vars.phase !== 'play')
    if (game.vars.phase === 'title' && (game.ui.clicked('title_begin') || game.input.pressed('start'))) this.begin()
    if (game.vars.phase === 'play') this.play(moth, dt)
    if (game.vars.phase === 'end') this.shine(dt)
    this.look(moth)
    this.hintLeft = Math.max(0, this.hintLeft - dt)
  }

  play(moth: Thing, dt: number) {
    const { game } = this
    this.time += dt
    const near = clamp(1 - Math.max(RAIN.from - moth.x, moth.x - RAIN.to, 0) / 14)
    const wet = near > 0 ? this.rain.update(game, moth, dt) : 0
    if (wet > 0) game.sound.play('own:drop', { at: moth, vary: { pitch: 2 } })
    moth.set('glow', Math.max(0, moth.get('glow') - MOTH.fade * dt - wet * RAIN.costs))
    if (moth.get('glow') <= 0) this.goOut(moth)

    if (Math.abs(near - this.raining) > 0.04) {
      this.raining = near
      game.sound.bus('rain').volume(near * 0.8, { over: 0.4 })
    }
    if (moth.get('glow') < 0.45) this.say('hint_flower', true)
    if (moth.x > 33.2) this.say('hint_rain', true)
    if (moth.x > 65.2) this.say('hint_bat', true)
    if (game.ui.clicked('pause') || game.input.pressed('menu')) {
      showScreen(game, 'paused')
      game.pause()
    }
  }

  /** The light is gone: the moth wakes at the last lamp it lit. */
  goOut(moth: Thing) {
    const { game } = this
    game.sound.play('own:out')
    game.fade(1, 0.01, '#050716')
    game.fade(0, 1.4, '#050716')
    moth.teleport(this.home.x - 0.3, this.home.y - 0.3)
    moth.vx = moth.vy = 0
    moth.set('glow', MOTH.wakeLight)
    this.view = { ...this.home }
    this.say('hint_out')
  }

  onEvent(name: string, data: Plain) {
    const { game } = this
    const moth = game.find('Moth')
    if (name === 'weak') this.say('hint_weak')
    if (name === 'gate') this.say('hint_gate')
    if (name === 'bitten' && moth) {
      const from = data as unknown as Point
      const dx = moth.centre.x - from.x, dy = moth.centre.y - from.y, far = Math.hypot(dx, dy) + 0.01
      moth.vx = (dx / far) * 11
      moth.vy = (dy / far) * 11
      moth.set('glow', Math.max(0, moth.get('glow') - BAT.takes))
      game.camera.shake(0.25, 0.18)
      game.burst(from.x, from.y, { count: 18, color: '#ffd48a', to: '#ff7a5c', speed: 5, life: 0.6, size: 0.08, blend: 'add' })
      game.sound.play('own:bite')
    }
    if (name === 'lamp') {
      this.home = data as unknown as Point
      const left = game.findAll('Lamp').filter((lamp) => !lamp.get('lit')).length
      if (left === 7) game.music.layer('pulse', 1, { fade: 3 })
      if (left === 5) game.music.layer('bells', 1, { fade: 3 })
      if (left === 0) this.finish()
    }
  }

  finish() {
    const { game } = this
    this.record = this.best === 0 || this.time < this.best
    if (this.record) this.best = this.time
    game.save('best', this.best)
    game.vars.phase = 'end'
    game.ui.show('pause', false)
    game.sound.bus('rain').volume(0, { over: 2 })
    game.sound.play('own:shine')
    this.after(3.2, 'showEnd')
  }

  showEnd() { showScreen(this.game, 'end') }

  /** All the lamps are lit: light runs through the whole garden. */
  shine(dt: number) {
    const { game } = this
    this.dawn = Math.min(1, this.dawn + dt / 2.5)
    if (game.random() < 0.25) {
      const v = game.camera.view
      game.burst(v.x + game.random() * v.w, 3 + game.random() * 8, { count: 3, color: '#fff1c4', to: '#ffb3e0', speed: 0.7, life: 1.8, size: 0.08, blend: 'add' })
    }
    if (game.ui.clicked('end_again') || (this.dawn === 1 && game.input.pressed('start'))) this.leave()
  }

  leave() {
    this.game.save('again', true)
    this.game.restart({ fade: 0.8 })
  }

  whilePaused() {
    const { game } = this
    settings(game, true)
    if (game.ui.clicked('paused_restart')) this.leave()
    else if (game.ui.clicked('paused_resume') || game.input.pressed('menu') || game.input.pressed('start')) {
      showScreen(game, null)
      game.resume()
    }
  }

  /** The camera goes a little ahead of the moth and never past the garden's ends. */
  look(moth: Thing) {
    const { camera, levelSize } = this.game
    const half = camera.view.w / 2, tall = camera.view.h
    const x = clamp(moth.centre.x + moth.vx * 0.45, half, levelSize.width - half)
    const y = tall > 14 ? 5 : clamp(moth.centre.y, tall / 2 - 0.4, 12.4 - tall / 2)
    this.view = { x: mix(this.view.x, x, 0.06), y: mix(this.view.y, y, 0.06) }
    camera.lookAt(this.view.x, this.view.y)
  }

  /** Shows a line of help. With `once`, only the first time. */
  say(hint: Hint, once = false) {
    if (once && (this.told.includes(hint) || this.hintLeft > 0)) return
    this.told.push(hint)
    this.hint = hint
    this.hintLeft = 5
  }

  draw(g: Draw) {
    const { game } = this
    const phase = game.vars.phase
    const glow = game.find('Moth')?.get('glow') ?? 1
    drawNight(g, game, this.dawn)
    if (this.raining > 0) this.rain.draw(g)
    drawAir(g, game, phase === 'play' ? clamp(1 - glow / 0.35) : -this.dawn)
    if (phase === 'play') drawPlay(g, game, this.hint === '' ? '' : game.t(this.hint), Math.min(1, this.hintLeft * 2))
    drawScreens(g, game, { time: this.time, best: this.best, record: this.record })
  }
}
