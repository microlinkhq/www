import { agentPromptFor } from 'helpers/agent-prompt'
import {
  defaultToggleValues,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'

export const MEDIA_KINDS = ['video', 'audio']

const flagWhenOn = name => on => on ? { [name]: true } : {}

export const MEDIA_TOGGLES = [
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
    name: 'meta',
    label: 'Metadata',
    defaultValue: true,
    params: on => (on ? {} : { meta: false })
  }
]

export const DEFAULT_VALUES = defaultToggleValues(MEDIA_TOGGLES)

export const isDefaultValues = values =>
  MEDIA_TOGGLES.every(({ name }) => values[name] === DEFAULT_VALUES[name])

export const selectedKinds = values => MEDIA_KINDS.filter(kind => values[kind])

export const mediaParams = (values = DEFAULT_VALUES) =>
  toggleParams({}, MEDIA_TOGGLES, values)

export const mediaQuery = (url, values) =>
  [`url=${encodeURIComponent(url)}`, paramsQuery(mediaParams(values))]
    .filter(Boolean)
    .join('&')

export const mediaPrompt = (url, values = DEFAULT_VALUES) => {
  const kinds = selectedKinds(values)
  const media = kinds.length > 0 ? kinds.join(' and ') : 'media'
  return agentPromptFor(
    `extract the ${media} from ${url} and return the structured result`
  )
}
