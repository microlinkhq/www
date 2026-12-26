export const TOOL_PATH = '/tools/image-extractor'
export const TOOL_URL = `https://microlink.io${TOOL_PATH}`
export const TOOL_NAME = 'Microlink Image Extractor'

export const EXAMPLES = [
  { label: 'Wikipedia article', url: 'https://en.wikipedia.org/wiki/Cat' },
  { label: 'GitHub organization', url: 'https://github.com/microlinkhq' },
  { label: 'News site', url: 'https://www.theverge.com' }
]

export const countImages = count =>
  `${count} ${count === 1 ? 'image' : 'images'}`
