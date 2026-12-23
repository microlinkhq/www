import { trackEvent } from 'helpers/gtag'

import { DEFAULT_PDF_OPTIONS, getPdfAssets, toSettings } from '../options'
import { getRequestOptions } from '../request-options'

const getFileName = sourceUrl => {
  try {
    const parsed = new URL(sourceUrl)
    return (parsed.hostname + parsed.pathname)
      .replace(/\/+$/g, '')
      .replace(/[^a-zA-Z0-9.-]/g, '-')
      .replace(/-+/g, '-')
  } catch {
    return 'document'
  }
}

export const PDF_BULK_CAPTURE = {
  historyKey: 'pdf-history/bulk',
  zipName: 'microlink-pdfs.zip',
  initialOptions: { urlsText: '', ...DEFAULT_PDF_OPTIONS },
  assetKey: 'pdf',
  getRequestOptions: options => getRequestOptions(options),
  getAssets: getPdfAssets,
  toSettings,
  getFileName,
  getFileExtension: () => 'pdf',
  missingMessage: 'No PDF returned',
  errorMessage: 'Failed to generate PDF',
  onGenerate: urls => trackEvent('pdf bulk generate', { count: urls.length })
}
