export const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export const ease = t => t * t * t * (t * (t * 6 - 15) + 10)

export const variationShift = variation => {
  const n = Number(variation) || 0
  if (!n) return [0, 0]
  const wave = k => {
    const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453
    return v - Math.floor(v) - 0.5
  }
  return [wave(1) * 6, wave(2) * 6]
}
