import { COLOUR } from './numbers'
import { clock } from './maths'

const TITLE = 'own:cinzel', WORDS = 'own:varela-round'
const LABELS = ['begin', 'resume', 'restart', 'again', 'sound', 'language'] as const

/** The menus are columns of buttons that the engine places and clicks. This file says where they are and how they look. */
export function placeScreens(game: Game) {
  const { ui } = game
  const menu = (name: string, y: number, rows: readonly string[]) => {
    ui.set(name, { kind: 'column', anchor: 'center', at: [0, y], gap: 6, shown: false })
    for (const row of rows) ui.set(name + '_' + row, { kind: 'button', in: name, size: [132, row === rows[0] ? 32 : 29] })
  }
  menu('title', 58, ['begin', 'sound', 'language'])
  menu('paused', 24, ['resume', 'restart', 'sound', 'language'])
  menu('end', 66, ['again', 'language'])
  ui.set('pause', { kind: 'button', anchor: 'top-right', at: [8, 8], size: [29, 29], shown: false })
}

/** Shows one menu, or none, and gives it the keys. */
export function showScreen(game: Game, name: 'title' | 'paused' | 'end' | null) {
  for (const one of ['title', 'paused', 'end']) game.ui.show(one, one === name, 0.25)
  game.ui.show('pause', name === null, 0.25)
  const first = { title: 'title_begin', paused: 'paused_resume', end: 'end_again' }
  game.ui.focus(name === null ? null : first[name])
}

/** Sound and language can be changed in every menu; M works at any time. */
export function settings(game: Game, menu: boolean) {
  const { ui, prefs, languages } = game
  const clicked = (row: string) => ['title', 'paused', 'end'].some((menu) => ui.box(menu + '_' + row) !== null && ui.clicked(menu + '_' + row))
  if (game.input.pressed('mute') || (menu && clicked('sound'))) prefs.set({ sound: !prefs.sound, music: !prefs.sound })
  if (menu && clicked('language')) game.language = languages[(languages.indexOf(game.language) + 1) % languages.length] ?? 'en'
}

export function drawScreens(g: Draw, game: Game, run: { time: number; best: number; record: boolean }) {
  const { ui } = game, S = g.screen, U = ui.scale, middle = g.width / 2, half = g.height / 2
  const shown = (name: string): number => ui.box(name)?.shown ?? 0
  const line = (text: string, y: number, size: number, alpha: number, color: string = COLOUR.paper) =>
    S.text(text, middle, y, { size, font: WORDS, color, alpha, align: 'center', fit: { w: g.width * 0.9, h: size * 1.3 }, outline: { width: size * 0.09, color: COLOUR.ink, alpha: 0.7 } })
  const heading = (text: string, y: number, size: number, alpha: number) => {
    const r = size * 4.5, mid = y + size * 0.6
    S.circle(middle, mid, r, S.radial(middle, mid, r, [[0, COLOUR.amber, 0.34], [0.5, COLOUR.amber, 0.1], [1, COLOUR.amber, 0]]), { blend: 'add', alpha })
    S.text(text, middle, y, { size, font: TITLE, color: COLOUR.light, alpha, align: 'center', fit: { w: g.width * 0.92, h: size * 1.3 }, outline: { width: size * 0.05, color: '#3a2145' } })
  }
  const veil = Math.max(shown('title') * 0.35, shown('paused') * 0.6, shown('end') * 0.18)
  if (veil > 0) S.rect(0, 0, g.width, g.height, COLOUR.ink, { alpha: veil })

  const title = shown('title'), paused = shown('paused'), end = shown('end')
  if (title > 0) {
    heading('Nine Lamps', half - 88 * U, 46 * U, title)
    line(game.t('tagline'), half - 26 * U, 13 * U, title)
    line(game.t('how'), half + 117 * U, 10 * U, title * 0.8)
  }
  if (paused > 0) heading(game.t('paused'), half - 96 * U, 32 * U, paused)
  if (end > 0) {
    heading(game.t('end_title'), half - 92 * U, 36 * U, end)
    line(game.t('end_time', { time: clock(run.time) }), half - 34 * U, 15 * U, end)
    line(run.record ? game.t('end_new') : game.t('end_best', { time: clock(run.best) }), half - 10 * U, 11 * U, end * 0.9, COLOUR.petal)
  }

  const words: Record<(typeof LABELS)[number], string> = {
    begin: game.t('begin'), resume: game.t('resume'), restart: game.t('restart'), again: game.t('again'),
    sound: game.t(game.prefs.sound ? 'sound_on' : 'sound_off'), language: game.t('other_language'),
  }
  for (const menu of ['title', 'paused', 'end']) {
    for (const row of LABELS) {
      const b = ui.box(menu + '_' + row)
      if (b === null || b.shown === 0) continue
      const main = row === 'begin' || row === 'resume' || row === 'again', hot = b.state !== 'idle'
      const down = b.state === 'pressed' ? U : 0
      // The chosen button shines: many thin layers, each a little wider, so that the light has no edge.
      if (main && hot) for (let k = 1; k <= 12; k += 1) S.roundRect(b.x - k * U, b.y + down - k * U, b.w + 2 * k * U, b.h + 2 * k * U, b.h / 2 + k * U, COLOUR.amber, { alpha: b.shown * 0.07 * (1 - k / 13) })
      S.roundRect(b.x, b.y + down, b.w, b.h, b.h / 2, main ? S.linear(0, b.y, 0, b.y + b.h, [[0, '#ffe2a0'], [1, '#f0a03c']]) : '#1a2350', { alpha: b.shown * (main ? 1 : 0.85) })
      S.roundRect(b.x, b.y + down, b.w, b.h, b.h / 2, hot ? '#fff1d2' : main ? '#ffcf7d' : '#5468ad', { line: U, alpha: b.shown })
      const size = (main ? 14 : 11) * U
      S.text(words[row], b.x + b.w / 2, b.y + down + (b.h - size * 1.25) / 2, { size, font: WORDS, color: main ? '#3a2145' : COLOUR.paper, align: 'center', alpha: b.shown, fit: { w: b.w - 16 * U, h: b.h } })
    }
  }
  const p = ui.box('pause')
  if (p !== null && p.shown > 0) {
    S.circle(p.x + p.w / 2, p.y + p.h / 2, p.w / 2, COLOUR.ink, { alpha: 0.55 * p.shown })
    for (const k of [0.36, 0.56]) S.roundRect(p.x + p.w * k, p.y + p.h * 0.31, p.w * 0.1, p.h * 0.38, U, COLOUR.paper, { alpha: p.shown })
  }
}

/** Nine small lamps at the top say how far you are; a line at the foot says what is new. */
export function drawPlay(g: Draw, game: Game, hint: string, hintAlpha: number) {
  const S = g.screen, U = game.ui.scale
  const lamps = game.findAll('Lamp')
  lamps.forEach((lamp, i) => {
    const x = g.width / 2 + (i - 4 + (Math.floor(i / 3) - 1) * 0.5) * 15 * U, y = 21 * U, lit = lamp.get('glow')
    if (lit > 0) S.circle(x, y, 10 * U, S.radial(x, y, 10 * U, [[0, COLOUR.amber, 0.7 * lit], [1, COLOUR.amber, 0]]), { blend: 'add' })
    S.path(`M ${x - 3.6 * U} ${y - 4 * U} L ${x + 3.6 * U} ${y - 4 * U} L ${x + 2.4 * U} ${y + 5 * U} L ${x - 2.4 * U} ${y + 5 * U} Z`, lit > 0 ? '#ffe9ad' : '#222d63')
    S.path(`M ${x - 5 * U} ${y - 4 * U} L ${x} ${y - 8 * U} L ${x + 5 * U} ${y - 4 * U} Z`, lit > 0 ? '#c98d45' : '#4a5aa0')
  })
  // An ember at the edge of the screen points to the next dark lamp.
  const moth = game.find('Moth')
  const next = lamps.find((lamp) => !lamp.get('lit'))
  if (moth && next && moth.distanceTo(next) > 6) S.circle(0, 0, 4 * U, COLOUR.amber, { at: next, edge: 20 * U, alpha: 0.6 + 0.3 * Math.sin(game.time * 4), glow: { blur: 7 * U, color: COLOUR.amber, alpha: 0.9 } })
  if (hint === '' || hintAlpha <= 0) return
  const size = 13 * U, wide = Math.min(g.width * 0.88, 330 * U)
  const box = game.measureText(hint, { size, width: wide, font: WORDS })
  const y = g.height - 26 * U - box.height
  S.roundRect(g.width / 2 - box.width / 2 - 14 * U, y - 7 * U, box.width + 28 * U, box.height + 13 * U, 13 * U, COLOUR.ink, { alpha: 0.72 * hintAlpha })
  S.text(hint, g.width / 2, y, { size, width: wide, font: WORDS, color: COLOUR.paper, align: 'center', alpha: hintAlpha })
}
