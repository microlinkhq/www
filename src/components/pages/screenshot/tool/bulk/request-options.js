export const getRequestOptions = options => ({
  meta: false,
  screenshot: { type: options.type, fullPage: options.fullPage },
  viewport: {
    width: Number(options.customWidth) || 1920,
    height: Number(options.customHeight) || 1080
  },
  adblock: options.adblock,
  force: !options.cache
})
