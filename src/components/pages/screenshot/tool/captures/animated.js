import { trackEvent } from 'helpers/gtag'

export const ANIMATED_DEVICES = {
  desktop: { apiName: 'Macbook Pro 13', width: 1440, height: 900 },
  tablet: { apiName: 'iPad', width: 768, height: 1024 },
  mobile: { apiName: 'iPhone 13 Pro Max', width: 428, height: 926 }
}

export const MIN_DURATION_S = 2
export const MAX_DURATION_S = 10
export const DEFAULT_DURATION_S = 5

export const getAnimatedDevice = ({ device }) =>
  ANIMATED_DEVICES[device] || ANIMATED_DEVICES.desktop

const getDurationMs = ({ duration }) => {
  const seconds = Number(duration) || DEFAULT_DURATION_S
  return Math.min(Math.max(seconds, MIN_DURATION_S), MAX_DURATION_S) * 1000
}

export const ANIMATED_CAPTURE = {
  historyKey: 'screenshot-history/animated',
  initialOptions: {
    url: '',
    adblock: true,
    cache: true,
    device: 'desktop',
    duration: String(DEFAULT_DURATION_S)
  },
  getRequestOptions: options => ({
    meta: false,
    screenshot: { animated: { duration: getDurationMs(options) } },
    device: getAnimatedDevice(options).apiName,
    adblock: options.adblock,
    force: !options.cache
  }),
  getAssets: ({ screenshot }) =>
    screenshot && { screenshot, previewImage: screenshot.url },
  toSettings: options => ({
    device: options.device,
    duration: options.duration,
    adblock: options.adblock,
    cache: options.cache
  }),
  fromSettings: ({ adblock = true, cache = true, device, duration }) => ({
    adblock,
    cache,
    device: device || 'desktop',
    duration: duration || String(DEFAULT_DURATION_S)
  }),
  errorMessage: 'Failed to capture animated screenshot.',
  onGenerate: () => trackEvent('screenshot generate', { variant: 'animated' })
}
