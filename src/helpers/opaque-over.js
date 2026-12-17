import { parseToRgb, rgb } from 'polished'

export const OPAQUE = 1

export const opaqueOver = (color, backdrop) => {
  const { red, green, blue, alpha = OPAQUE } = parseToRgb(color)
  if (alpha === OPAQUE) return color
  const base = parseToRgb(backdrop)
  const blend = (channel, baseChannel) =>
    Math.round(channel * alpha + baseChannel * (OPAQUE - alpha))
  return rgb(
    blend(red, base.red),
    blend(green, base.green),
    blend(blue, base.blue)
  )
}
