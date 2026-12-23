import { trackEvent } from 'helpers/gtag'

import { SCREENSHOT_FAILED, getScreenshot } from './shared'

export const PHONE_DEVICES = [
  {
    id: 'iphone-17',
    label: 'iPhone 17',
    width: 393,
    height: 852
  },
  {
    id: 'iphone-17-pro-max',
    label: 'iPhone 17 Pro Max',
    width: 440,
    height: 956
  },
  {
    id: 'iphone-17-pro',
    label: 'iPhone 17 Pro',
    width: 402,
    height: 874
  },
  {
    id: 'iphone-17-air',
    label: 'iPhone 17 Air',
    width: 414,
    height: 896
  },
  {
    id: 'galaxy-s26-ultra',
    label: 'Samsung Galaxy S26 Ultra',
    width: 412,
    height: 915
  },
  {
    id: 'galaxy-s26',
    label: 'Samsung Galaxy S26',
    width: 360,
    height: 800
  },
  {
    id: 'galaxy-a16',
    label: 'Samsung Galaxy A16',
    width: 360,
    height: 780
  },
  {
    id: 'galaxy-a06',
    label: 'Samsung Galaxy A06',
    width: 360,
    height: 800
  },
  {
    id: 'pixel-10-pro',
    label: 'Google Pixel 10 Pro',
    width: 412,
    height: 892
  },
  {
    id: 'pixel-10-pro-xl',
    label: 'Google Pixel 10 Pro XL',
    width: 448,
    height: 968
  },
  {
    id: 'pixel-10',
    label: 'Google Pixel 10',
    width: 412,
    height: 892
  }
]

const [DEFAULT_PHONE] = PHONE_DEVICES

export const getPhoneViewport = ({ phoneId, landscape }) => {
  const { width, height } =
    PHONE_DEVICES.find(({ id }) => id === phoneId) || DEFAULT_PHONE
  return landscape ? { width: height, height: width } : { width, height }
}

export const MOBILE_CAPTURE = {
  historyKey: 'screenshot-history/mobile',
  initialOptions: {
    url: '',
    type: 'png',
    fullPage: false,
    adblock: true,
    cache: true,
    phoneId: DEFAULT_PHONE.id,
    landscape: false
  },
  getRequestOptions: options => ({
    meta: false,
    screenshot: { type: options.type, fullPage: options.fullPage },
    viewport: {
      ...getPhoneViewport(options),
      isMobile: true,
      isLandscape: options.landscape
    },
    adblock: options.adblock,
    force: !options.cache
  }),
  getAssets: getScreenshot,
  toSettings: options => ({
    type: options.type,
    fullPage: options.fullPage,
    phoneId: options.phoneId,
    landscape: options.landscape,
    adblock: options.adblock,
    cache: options.cache
  }),
  fromSettings: ({ adblock = true, cache = true, ...settings }) => ({
    type: settings.type,
    fullPage: settings.fullPage,
    phoneId: settings.phoneId || DEFAULT_PHONE.id,
    landscape: settings.landscape || false,
    adblock,
    cache
  }),
  errorMessage: SCREENSHOT_FAILED,
  onGenerate: () => trackEvent('screenshot generate', { variant: 'mobile' })
}
