export const DEFAULT_PDF_OPTIONS = {
  format: 'A4',
  landscape: false,
  mediaType: 'screen',
  scale: '0.6',
  margin: '10px',
  width: '',
  height: '',
  pageFrom: '',
  pageTo: '',
  adblock: true,
  cache: true,
  waitForLoad: false
}

export const toSettings = options => ({
  format: options.format,
  landscape: options.landscape,
  mediaType: options.mediaType,
  scale: options.scale,
  margin: options.margin,
  width: options.width,
  height: options.height,
  pageFrom: options.pageFrom,
  pageTo: options.pageTo,
  adblock: options.adblock,
  cache: options.cache,
  waitForLoad: options.waitForLoad
})

export const fromSettings = ({
  adblock = true,
  cache = true,
  ...settings
}) => ({
  ...Object.fromEntries(
    Object.entries(DEFAULT_PDF_OPTIONS).map(([name, fallback]) => [
      name,
      settings[name] || fallback
    ])
  ),
  adblock,
  cache
})

export const getPdfAssets = ({ pdf, screenshot }) => pdf && { pdf, screenshot }
