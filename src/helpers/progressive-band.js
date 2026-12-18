import { colors } from 'theme'

const BAND_STEPS = [
  [9, 0, 48],
  [8, 48, 52],
  [7, 52, 65],
  [6, 65, 79],
  [5, 79, 100]
]

export const progressiveBand = hue => {
  const stops = BAND_STEPS.flatMap(([step, from, to]) => {
    const color = colors[`${hue}${step}`]
    if (!color) throw new TypeError(`No ${hue}${step} in the theme colors`)
    return [`${color} ${from}%`, `${color} ${to}%`]
  })
  return `radial-gradient(circle at center right, ${stops.join(', ')})`
}
