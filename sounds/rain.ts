export default function sound(s: Sound): void {
  s.length(6)
  s.loop()
  s.weather({ kind: 'rain', surface: 'soil', density: 150, size: 1.8 })
}
