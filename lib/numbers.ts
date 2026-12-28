// The numbers that make the game feel as it does. Lengths are in tiles, times in seconds, light runs from 0 to 1.
export const MOTH = {
  speed: 4.2, // tiles a second
  grip: 5, // how quickly it follows your hand
  startLight: 0.75,
  fade: 0.028, // light lost each second
  wakeLight: 0.7, // light after it went out
  sight: [1.5, 3.6] as const, // how far it sees with no light, and how much further with all of it
}
export const LAMP = { costs: 0.22, needs: 0.3, reach: 1.1, shine: 5.2 }
export const FLOWER = { gives: 0.65, reach: 1, opensAgain: 11 }
export const RAIN = { from: 35.5, to: 62, drops: 110, speed: 11, costs: 0.035 }
export const BAT = {
  speed: 3.4,
  sees: 13,
  ignoresBelow: 0.3, // a moth with less light than this is safe
  takes: 0.3,
  rest: 2.6, // after it hit you
  lampDraws: 7, // how long a new lamp holds its eye
}

export const COLOUR = {
  skyTop: '#0b1030', skyLow: '#33508a', moon: '#eef0dc', star: '#cfd9ff',
  night: '#33489a', // laid over the garden where no light falls
  light: '#ffd48a', amber: '#ffb04a', petal: '#ffb3e0', ink: '#0b0f24', paper: '#fff1d2',
}
