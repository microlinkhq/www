export const HTML_EDITOR_PATH = 'index.html'

export const TOOL_PATH = '/tools/html-to-image'
export const TOOL_URL = `https://microlink.io${TOOL_PATH}`
export const TOOL_NAME = 'Microlink HTML to Image Converter'

export const FORMAT_OPTIONS = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPG' },
  { value: 'webp', label: 'WebP' }
]

export const SCALE_OPTIONS = [
  { value: 1, label: '1x' },
  { value: 2, label: '2x' }
]

export const GENERATE_EVENT = 'html to image generate'

export const SIZE_PRESETS = [
  { value: 'open-graph', label: 'Open Graph', width: 1200, height: 630 },
  { value: 'x', label: 'X post', width: 1600, height: 900 },
  { value: 'linkedin', label: 'LinkedIn post', width: 1200, height: 627 },
  {
    value: 'instagram-square',
    label: 'Instagram square',
    width: 1080,
    height: 1080
  },
  {
    value: 'instagram-portrait',
    label: 'Instagram portrait',
    width: 1080,
    height: 1350
  },
  { value: 'story', label: 'Story', width: 1080, height: 1920 },
  { value: 'youtube', label: 'YouTube thumbnail', width: 1280, height: 720 },
  { value: 'pinterest', label: 'Pinterest pin', width: 1000, height: 1500 }
]

export const CUSTOM_SIZE = 'custom'

export const presetFor = ({ width, height }) =>
  SIZE_PRESETS.find(
    preset => preset.width === Number(width) && preset.height === Number(height)
  )
