/** Generates a random pastel hex color string. */

export function randomPastelColor(): string {
  const hue = Math.floor(Math.random() * 360)
  const saturation = 50 + Math.floor(Math.random() * 20)
  const lightness = 70 + Math.floor(Math.random() * 15)
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`
}
