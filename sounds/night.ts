export default function song(m: Song): void {
  m.tempo(76)
  m.key('D dorian')
  m.form({ loop: 16 })
  const air = m.synth('air', {
    osc: [{ wave: 'triangle', level: 0.6 }, { wave: 'saw', level: 0.18, fine: 7 }, { wave: 'saw', level: 0.18, fine: -7 }],
    filter: { kind: 'lowpass', cutoff: 900, resonance: 0.1 }, amp: { attack: 1.1, decay: 0.5, sustain: 0.8, release: 1.8 },
  })
  const glass = m.synth('glass', {
    osc: [{ wave: 'sine', level: 0.7 }, { wave: 'sine', octave: 1, level: 0.22 }, { wave: 'sine', octave: 2, level: 0.08 }],
    amp: { attack: 0.004, decay: 1.4, sustain: 0, release: 1.2 },
  })
  const string = m.synth('string', { string: { decay: 0.9, brightness: 0.35 }, amp: { attack: 0.002, decay: 1.2, sustain: 0, release: 0.5 } })
  const low = m.synth('low', { osc: [{ wave: 'sine', level: 0.8 }, { wave: 'triangle', level: 0.2 }], amp: { attack: 0.03, decay: 0.8, sustain: 0.5, release: 0.5 } })

  const chords = 'Dm9 Bbmaj7 Fmaj7 C6 Dm9 Bbmaj7 Gm9 Asus4'
  m.track(air, { volume: 0.5, reverb: 0.45 }).chords(chords, { beats: 4, octave: 3 }).chords('Bbmaj7 C6 Fmaj7 Dm9 Gm9 Am7 Bbmaj7 Asus4', { beats: 4, octave: 3 })
  m.track(low, { volume: 0.6 }).play('D2:4 | Bb1:4 | F2:4 | C2:4 | D2:4 | Bb1:4 | G1:4 | A1:4 | Bb1:4 | C2:4 | F2:4 | D2:4 | G1:4 | A1:4 | Bb1:4 | A1:4')
  m.track(glass, { volume: 0.34, reverb: 0.5, pan: -0.15 })
    .play('- A4:1 D5:2 | F5:1.5 E5:0.5 D5:2 | C5:3 A4:1 | G4:4 | - A4:1 D5:2 | F5:1.5 G5:0.5 A5:2 | Bb5:1 A5:1 G5:2 | E5:4')
    .play('D5:1 F5:1 A5:2 | G5:1.5 F5:0.5 E5:2 | F5:1 C5:3 | A4:4 | Bb4:1 D5:1 G5:2 | E5:2 C5:2 | D5:3 F5:1 | E5:4')
  m.track(string, { layer: 'pulse', volume: 0.42, reverb: 0.3, pan: 0.2 }).chords(chords, { beats: 4, style: 'arpeggio', octave: 4 }).chords('Bbmaj7 C6 Fmaj7 Dm9 Gm9 Am7 Bbmaj7 Asus4', { beats: 4, style: 'arpeggio', octave: 4 })
  m.track(glass, { layer: 'bells', volume: 0.26, reverb: 0.6, pan: 0.3 })
    .play('- - A6:1 - | - F6:1 - - | - - C6:1 E6:1 | - - - - | - - A6:1 - | - D6:1 - F6:1 | - - Bb5:1 - | - E6:1 A6:1 -')
    .play('- - D6:1 F6:1 | - E6:1 - - | - - A6:1 - | - F6:1 D6:1 - | - - G6:1 - | - E6:1 - C6:1 | - - F6:1 - | - E6:1 - -')
  m.humanize(0.3)
}
