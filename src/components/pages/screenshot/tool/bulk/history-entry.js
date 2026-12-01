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
  screenshot: data.screenshot,
  thumbnail,
  ...details,
  settings: {
    url,
    type: options.type,
    fullPage: options.fullPage,
    device: options.device,
    customWidth: options.customWidth,
    customHeight: options.customHeight,
    adblock: options.adblock,
    cache: options.cache
  }
})
