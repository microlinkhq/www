import { trackEvent } from 'helpers/gtag'

import { getViewportWidth } from 'components/pages/screenshot/tool/viewport/devices'

import { SCREENSHOT_FAILED, getScreenshot } from './shared'

export const FULL_PAGE_CAPTURE = {
  historyKey: 'screenshot-history/full-page',
  initialOptions: {
    url: '',
    type: 'png',
    fullPage: false,
    adblock: true,
    cache: true,
    device: 'desktop',
    customWidth: '1920'
  },
  getRequestOptions: options => ({
    meta: false,
    screenshot: { type: options.type, fullPage: true },
    viewport: { width: getViewportWidth(options) },
    adblock: options.adblock,
    force: !options.cache
  }),
  getAssets: getScreenshot,
  toSettings: options => ({
    type: options.type,
    fullPage: options.fullPage,
    device: options.device,
    customWidth: options.customWidth,
    adblock: options.adblock,
    cache: options.cache
  }),
  fromSettings: ({ adblock = true, cache = true, ...settings }) => ({
    type: settings.type,
    fullPage: settings.fullPage,
    device: settings.device,
    customWidth: settings.customWidth,
    adblock,
    cache
  }),
  errorMessage: SCREENSHOT_FAILED,
  onGenerate: () => trackEvent('screenshot generate', { variant: 'full-page' })
}
