import {
  defaultToggleValues,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'

const LOGO_FIELD = 'logo'

export const LOGO_TOGGLES = [
  {
    name: 'palette',
    label: 'Palette',
    defaultValue: true,
    params: on => (on ? { palette: true } : {})
  },
  {
    name: 'dark',
    label: 'Dark theme',
    defaultValue: false,
    params: on => (on ? { colorScheme: 'dark' } : {})
  }
]

export const DEFAULT_VALUES = defaultToggleValues(LOGO_TOGGLES)

export const logoParams = (values = DEFAULT_VALUES) => ({
  ...toggleParams({}, LOGO_TOGGLES, values),
  filter: LOGO_FIELD
})

export const logoQuery = (url, values) =>
  `url=${encodeURIComponent(url)}&${paramsQuery(logoParams(values))}`
