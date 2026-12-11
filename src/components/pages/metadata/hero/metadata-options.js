import {
  defaultToggleValues,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'

const flagWhenOn = name => on => on ? { [name]: true } : {}

export const METADATA_TOGGLES = [
  {
    name: 'palette',
    label: 'Palette',
    defaultValue: true,
    params: flagWhenOn('palette')
  },
  {
    name: 'video',
    label: 'Video',
    defaultValue: true,
    params: flagWhenOn('video')
  },
  {
    name: 'audio',
    label: 'Audio',
    defaultValue: true,
    params: flagWhenOn('audio')
  },
  {
    name: 'iframe',
    label: 'Iframe',
    defaultValue: false,
    params: flagWhenOn('iframe')
  }
]

const DEFAULT_VALUES = defaultToggleValues(METADATA_TOGGLES)

export const metadataParams = (values = DEFAULT_VALUES) =>
  toggleParams({}, METADATA_TOGGLES, values)

export const metadataQuery = (url, values) =>
  [`url=${encodeURIComponent(url)}`, paramsQuery(metadataParams(values))]
    .filter(Boolean)
    .join('&')
