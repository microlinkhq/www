import { getContrast, mix, rgb } from 'polished'

const CHANNELS = 4
const HUE_BINS = 24
const DEGREES_PER_BIN = 360 / HUE_BINS
const MIN_ALPHA = 128
const MIN_CHROMA = 48
const MIN_COLORFUL_SHARE = 0.04

const BACKGROUND_STRENGTH = 0.1
const BORDER_STRENGTH = 0.4
const MIN_TEXT_CONTRAST = 4.5
const DARKEN_STEP = 0.05

const hueOf = (r, g, b, max, chroma) => {
  if (max === r) return 60 * ((g - b) / chroma)
  if (max === g) return 60 * ((b - r) / chroma + 2)
  return 60 * ((r - g) / chroma + 4)
}

const hueBin = hue => (Math.round(hue / DEGREES_PER_BIN) + HUE_BINS) % HUE_BINS

const withNeighbors = (bin, index, bins) =>
  [bins.at(index - 1), bins[(index + 1) % HUE_BINS]].reduce(
    (sum, { weight, r, g, b }) => ({
      weight: sum.weight + weight,
      r: sum.r + r,
      g: sum.g + g,
      b: sum.b + b
    }),
    bin
  )

export const dominantColor = pixels => {
  const bins = Array.from({ length: HUE_BINS }, () => ({
    weight: 0,
    r: 0,
    g: 0,
    b: 0
  }))
  let opaque = 0
  let colorful = 0

  for (let i = 0; i < pixels.length; i += CHANNELS) {
    if (pixels[i + 3] < MIN_ALPHA) continue
    opaque += 1
    const r = pixels[i]
    const g = pixels[i + 1]
    const b = pixels[i + 2]
    const max = Math.max(r, g, b)
    const chroma = max - Math.min(r, g, b)
    if (chroma < MIN_CHROMA) continue
    colorful += 1
    const bin = bins[hueBin(hueOf(r, g, b, max, chroma))]
    bin.weight += chroma
    bin.r += r * chroma
    bin.g += g * chroma
    bin.b += b * chroma
  }

  if (colorful === 0 || colorful / opaque < MIN_COLORFUL_SHARE) return null

  const { weight, r, g, b } = bins
    .map(withNeighbors)
    .reduce((top, bin) => (bin.weight > top.weight ? bin : top))
  return rgb(
    Math.round(r / weight),
    Math.round(g / weight),
    Math.round(b / weight)
  )
}

const readableOn = (background, color) => {
  let readable = color
  let strength = 1
  while (
    strength > 0 &&
    getContrast(readable, background) < MIN_TEXT_CONTRAST
  ) {
    strength -= DARKEN_STEP
    readable = mix(Math.max(strength, 0), color, 'black')
  }
  return readable
}

export const brandTint = color => {
  if (!color) return null
  const background = mix(BACKGROUND_STRENGTH, color, 'white')
  return {
    color: readableOn(background, color),
    background,
    border: mix(BORDER_STRENGTH, color, 'white')
  }
}
