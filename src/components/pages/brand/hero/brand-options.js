import {
  defaultToggleValues,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'

export const BRAND_GROUPS = [
  ['logo', 'Logo'],
  ['colors', 'Colors'],
  ['typography', 'Typography'],
  ['components', 'Components'],
  ['layout', 'Layout']
]

const groupToggle = ([name, label]) => ({
  name,
  label,
  defaultValue: true,
  params: on => ({ brand: { [name]: on } })
})

export const BRAND_TOGGLES = [
  ...BRAND_GROUPS.map(groupToggle),
  {
    name: 'dark',
    label: 'Dark theme',
    defaultValue: false,
    params: on => (on ? { colorScheme: 'dark' } : {})
  }
]

export const DEFAULT_VALUES = defaultToggleValues(BRAND_TOGGLES)

export const selectedGroups = values =>
  BRAND_GROUPS.map(([name]) => name).filter(name => values[name])

const collapseBrand = params => {
  const groups = Object.values(params.brand)
  return groups.every(Boolean) ? { ...params, brand: true } : params
}

export const brandParams = (values = DEFAULT_VALUES) =>
  collapseBrand(toggleParams({ meta: false }, BRAND_TOGGLES, values))

export const brandQuery = (url, values) =>
  [`url=${encodeURIComponent(url)}`, paramsQuery(brandParams(values))]
    .filter(Boolean)
    .join('&')
