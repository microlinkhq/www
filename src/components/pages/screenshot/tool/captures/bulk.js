import { trackEvent } from 'helpers/gtag'
import { getHostname } from 'helpers/url-input'

import { getViewport } from 'components/pages/screenshot/tool/viewport/devices'

import { getScreenshot } from './shared'

export const BULK_CAPTURE = {
  historyKey: 'screenshot-history/bulk',
  zipName: 'microlink-screenshots.zip',
  initialOptions: {
    urlsText: '',
    type: 'png',
    fullPage: false,
    adblock: true,
    cache: true,
    device: 'desktop',
    customWidth: '1920',
    customHeight: '1080'
  },
  assetKey: 'screenshot',
  getRequestOptions: options => ({
    meta: false,
    screenshot: { type: options.type, fullPage: options.fullPage },
    viewport: getViewport(options),
    adblock: options.adblock,
    force: !options.cache
  }),
  getAssets: getScreenshot,
  toSettings: options => ({
    type: options.type,
    fullPage: options.fullPage,
    device: options.device,
    customWidth: options.customWidth,
    customHeight: options.customHeight,
    adblock: options.adblock,
    cache: options.cache
  }),
  getFileName: url => getHostname(url).replace(/\./g, '-') || 'screenshot',
  getFileExtension: settings => settings.type || 'png',
  missingMessage: 'No screenshot returned',
  errorMessage: 'Failed to capture screenshot',
  onGenerate: () => trackEvent('screenshot generate', { variant: 'bulk' })
}
