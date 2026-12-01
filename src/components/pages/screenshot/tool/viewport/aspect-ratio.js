export const ASPECT_RATIO_OPTIONS = [
  { value: '16:9', label: '16:9' },
  { value: '4:3', label: '4:3' },
  { value: '1:1', label: '1:1' },
  { value: '3:4', label: '3:4' },
  { value: '9:16', label: '9:16' },
  { value: '9:19.5', label: '9:19.5' }
]

export const parseAspectRatio = value => {
  const [widthRaw, heightRaw] = String(value || '')
    .split(':')
    .map(Number)

  if (
    !Number.isFinite(widthRaw) ||
    !Number.isFinite(heightRaw) ||
    heightRaw <= 0
  ) {
    return 16 / 9
  }

  return widthRaw / heightRaw
}

export const getClosestAspectRatioOption = (width, height) => {
  const target = width / height
  return ASPECT_RATIO_OPTIONS.reduce(
    (closest, option) => {
      const diff = Math.abs(parseAspectRatio(option.value) - target)
      return diff < closest.diff ? { value: option.value, diff } : closest
    },
    {
      value: ASPECT_RATIO_OPTIONS[0].value,
      diff: Number.POSITIVE_INFINITY
    }
  ).value
}

export const getHeightFromWidth = (width, aspectRatio) =>
  String(Math.max(1, Math.round(width / aspectRatio)))

export const getWidthFromHeight = (height, aspectRatio) =>
  String(Math.max(1, Math.round(height * aspectRatio)))
