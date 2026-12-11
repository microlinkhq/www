import {
  defaultToggleValues,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'

export const SCREENSHOT_TOGGLES = [
  {
    name: 'fullPage',
    label: 'Full page',
    defaultValue: false,
    params: on => (on ? { screenshot: { fullPage: true } } : {})
  },
  {
    name: 'darkMode',
    label: 'Dark mode',
    defaultValue: false,
    params: on => (on ? { colorScheme: 'dark' } : {})
  },
  {
    name: 'adblock',
    label: 'Block ads',
    defaultValue: true,
    params: on => (on ? {} : { adblock: false })
  }
]

const DEFAULT_VALUES = defaultToggleValues(SCREENSHOT_TOGGLES)

export const screenshotParams = (values = DEFAULT_VALUES) =>
  toggleParams({ screenshot: true }, SCREENSHOT_TOGGLES, values)

export const screenshotQuery = (url, values) =>
  `url=${encodeURIComponent(url)}&${paramsQuery(screenshotParams(values))}`
