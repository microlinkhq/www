import { trackEvent } from 'helpers/gtag'

import {
  DEFAULT_PDF_OPTIONS,
  fromSettings,
  getPdfAssets,
  toSettings
} from './options'
import { getRequestOptions } from './request-options'

export const PDF_CAPTURE = {
  historyKey: 'pdf-history',
  initialOptions: { url: '', ...DEFAULT_PDF_OPTIONS },
  getRequestOptions,
  getAssets: getPdfAssets,
  toSettings,
  fromSettings,
  errorMessage: 'Failed to generate PDF.',
  onGenerate: () => trackEvent('pdf generate')
}
