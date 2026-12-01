export const createHistoryEntry = ({
  id,
  url,
  data,
  thumbnail,
  details,
  options
}) => ({
  id,
  createdAt: Date.now(),
  pdf: data.pdf,
  screenshot: data.screenshot,
  thumbnail,
  ...details,
  settings: {
    url,
    format: options.format,
    landscape: options.landscape,
    mediaType: options.mediaType,
    scale: options.scale,
    margin: options.margin,
    width: options.width,
    height: options.height,
    adblock: options.adblock,
    cache: options.cache,
    waitForLoad: options.waitForLoad
  }
})
