import { getClosestAspectRatioOption } from './aspect-ratio'

const MAX_PERIMETER = 8000
const DEFAULT_WIDTH = 1920
const DEFAULT_HEIGHT = 1080

export const VIEWPORT_TOO_BIG = `Viewport perimeter (width + height) is too big. Please use ${MAX_PERIMETER}px or less.`

export const DEVICES = {
  desktop: { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 393, height: 852 }
}

export const DEVICE_OPTIONS = [
  { value: 'desktop', label: 'Desktop' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'mobile', label: 'Mobile' }
]

export const getViewportWidth = ({ customWidth }) =>
  Number(customWidth) || DEFAULT_WIDTH

export const getViewport = options => ({
  width: getViewportWidth(options),
  height: Number(options.customHeight) || DEFAULT_HEIGHT
})

export const isViewportTooBig = options => {
  const { width, height } = getViewport(options)
  return width + height > MAX_PERIMETER
}

export const getAspectRatio = options => {
  const { width, height } = getViewport(options)
  return getClosestAspectRatioOption(width, height)
}
