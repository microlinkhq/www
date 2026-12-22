const DEFAULT_SCALE = 0.6
const FULL_LOAD_TIMEOUT_MS = 4000

const getPageRanges = ({ pageFrom, pageTo }) => {
  const rawFrom = parseInt(pageFrom, 10)
  const rawTo = parseInt(pageTo, 10)
  const to = rawTo >= 1 ? rawTo : NaN
  const from = to >= 1 && !(rawFrom >= 1) ? 1 : rawFrom
  if (from >= 1 && to >= 1) {
    return `${Math.min(from, to)}-${Math.max(from, to)}`
  }
  if (from >= 1) return `${from}-`
}

const getPdfOptions = options => {
  const pdfOpts = {
    format: options.format,
    landscape: options.landscape,
    scale: Number(options.scale) || DEFAULT_SCALE
  }
  if (options.margin.trim()) pdfOpts.margin = options.margin.trim()
  if (options.width.trim()) pdfOpts.width = options.width.trim()
  if (options.height.trim()) pdfOpts.height = options.height.trim()

  const pageRanges = getPageRanges(options)
  if (pageRanges) pdfOpts.pageRanges = pageRanges

  return pdfOpts
}

export const getRequestOptions = (options, { prerender } = {}) => ({
  meta: false,
  pdf: getPdfOptions(options),
  screenshot: true,
  adblock: options.adblock,
  force: !options.cache,
  ...(prerender && { prerender }),
  mediaType: options.mediaType,
  ...(options.waitForLoad && { waitForTimeout: FULL_LOAD_TIMEOUT_MS })
})
