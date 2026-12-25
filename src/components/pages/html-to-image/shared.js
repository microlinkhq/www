export const HTML_EDITOR_PATH = 'index.html'

export const TOOL_PATH = '/tools/html-to-image'
export const TOOL_URL = `https://microlink.io${TOOL_PATH}`
export const TOOL_NAME = 'Microlink HTML to Image Converter'

export const FORMAT_OPTIONS = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPG' }
]

export const SCALE_OPTIONS = [
  { value: 1, label: '1x' },
  { value: 2, label: '2x' }
]

export const GENERATE_EVENT = 'html to image generate'
export const DOWNLOAD_EVENT = 'html to image download'
export const COPY_URL_EVENT = 'html to image copy url'

export const SIZE_PRESETS = [
  {
    value: 'open-graph',
    label: 'Open Graph',
    use: 'Link previews on Facebook, LinkedIn, Slack and chat apps',
    width: 1200,
    height: 630
  },
  {
    value: 'x',
    label: 'X post',
    use: 'Images attached to a post on X',
    width: 1600,
    height: 900
  },
  {
    value: 'linkedin',
    label: 'LinkedIn post',
    use: 'Images shared in a LinkedIn post',
    width: 1200,
    height: 627
  },
  {
    value: 'instagram-square',
    label: 'Instagram square',
    use: 'Square posts in the Instagram feed',
    width: 1080,
    height: 1080
  },
  {
    value: 'instagram-portrait',
    label: 'Instagram portrait',
    use: 'Portrait posts in the Instagram feed',
    width: 1080,
    height: 1350
  },
  {
    value: 'story',
    label: 'Story',
    use: 'Full screen Instagram and Facebook stories',
    width: 1080,
    height: 1920
  },
  {
    value: 'youtube',
    label: 'YouTube thumbnail',
    use: 'Custom thumbnails for YouTube videos',
    width: 1280,
    height: 720
  },
  {
    value: 'pinterest',
    label: 'Pinterest pin',
    use: 'Standard pins on Pinterest',
    width: 1000,
    height: 1500
  }
]

export const CUSTOM_SIZE = 'custom'

export const presetFor = ({ width, height }) =>
  SIZE_PRESETS.find(
    preset => preset.width === Number(width) && preset.height === Number(height)
  )

export const TEMPLATE_PARAM = 'template'

export const templateHref = value =>
  `${TOOL_PATH}?${TEMPLATE_PARAM}=${encodeURIComponent(value)}#tool`

export const readTemplateParam = search =>
  new URLSearchParams(search).get(TEMPLATE_PARAM)

export const withTemplateParam = (href, value) => {
  const url = new URL(href)
  url.searchParams.set(TEMPLATE_PARAM, value)
  return url.toString()
}

const MAX_RATIO_TERM = 16

const greatestCommonDivisor = (a, b) =>
  b ? greatestCommonDivisor(b, a % b) : a

export const aspectRatioLabel = ({ width, height }) => {
  const divisor = greatestCommonDivisor(width, height)
  const [w, h] = [width / divisor, height / divisor]
  if (w <= MAX_RATIO_TERM && h <= MAX_RATIO_TERM) return `${w}:${h}`
  return `${(width / height).toFixed(1)}:1`
}
