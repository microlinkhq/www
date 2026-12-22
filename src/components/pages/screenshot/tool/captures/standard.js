import { trackEvent } from 'helpers/gtag'

import {
  getAspectRatio,
  getViewport
} from 'components/pages/screenshot/tool/viewport/devices'

import { SCREENSHOT_FAILED, getScreenshot } from './shared'

const DEFAULT_OVERLAY_BACKGROUND =
  'linear-gradient(225deg, #FF057C 0%, #8D0B93 50%, #321575 100%)'

const toHexColor = value =>
  !value || value.startsWith('#') ? value : `#${value}`

const getOverlay = options => ({
  background: toHexColor(options.overlayCustomHex) || options.overlayBackground
})

export const STANDARD_CAPTURE = {
  historyKey: 'screenshot-history',
  initialOptions: {
    url: '',
    type: 'png',
    fullPage: false,
    adblock: true,
    cache: true,
    device: 'desktop',
    aspectRatio: '16:9',
    customWidth: '1920',
    customHeight: '1080',
    overlayEnabled: false,
    overlayBackground: DEFAULT_OVERLAY_BACKGROUND,
    overlayCustomHex: ''
  },
  getRequestOptions: options => ({
    meta: false,
    screenshot: {
      type: options.type,
      fullPage: options.fullPage,
      ...(options.overlayEnabled && { overlay: getOverlay(options) })
    },
    viewport: getViewport(options),
    adblock: options.adblock,
    force: !options.cache
  }),
  getAssets: getScreenshot,
  toSettings: options => ({
    type: options.type,
    fullPage: options.fullPage,
    device: options.device,
    aspectRatio: options.aspectRatio,
    customWidth: options.customWidth,
    customHeight: options.customHeight,
    overlayEnabled: options.overlayEnabled,
    overlayBackground: options.overlayBackground,
    overlayCustomHex: options.overlayCustomHex,
    adblock: options.adblock,
    cache: options.cache
  }),
  fromSettings: ({ adblock = true, cache = true, ...settings }) => ({
    type: settings.type,
    fullPage: settings.fullPage,
    device: settings.device,
    aspectRatio: settings.aspectRatio || getAspectRatio(settings),
    customWidth: settings.customWidth,
    customHeight: settings.customHeight,
    overlayEnabled: settings.overlayEnabled,
    overlayBackground: settings.overlayBackground || DEFAULT_OVERLAY_BACKGROUND,
    overlayCustomHex: settings.overlayCustomHex || '',
    adblock,
    cache
  }),
  errorMessage: SCREENSHOT_FAILED,
  onGenerate: () => trackEvent('screenshot generate', { variant: 'standard' })
}
