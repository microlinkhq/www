export const createColorParser = () => {
  const probe = document
    .createElement('canvas')
    .getContext('2d', { willReadFrequently: true })
  const colorCache = new Map()
  return value => {
    if (colorCache.has(value)) return colorCache.get(value)
    let rgb = [1, 1, 1]
    if (probe) {
      probe.clearRect(0, 0, 1, 1)
      probe.fillStyle = '#ffffff'
      probe.fillStyle = value
      probe.fillRect(0, 0, 1, 1)
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
      rgb = [r / 255, g / 255, b / 255]
    }
    colorCache.set(value, rgb)
    return rgb
  }
}
