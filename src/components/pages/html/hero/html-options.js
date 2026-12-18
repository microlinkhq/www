import {
  defaultToggleValues,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'

export const MAIN_SELECTOR = 'main'
export const IDLE_EVENT = 'networkidle0'

const isStaticFetch = values => values.javascript === false

export const HTML_TOGGLES = [
  {
    name: 'javascript',
    label: 'Run JavaScript',
    defaultValue: true,
    params: on => ({ prerender: on })
  },
  {
    name: 'main',
    label: 'Only <main>',
    defaultValue: false,
    params: on => (on ? { data: { html: { selector: MAIN_SELECTOR } } } : {})
  },
  {
    name: 'idle',
    label: 'Wait for network idle',
    defaultValue: false,
    params: on => (on ? { waitUntil: IDLE_EVENT } : {}),
    disabledWhen: isStaticFetch
  }
]

export const DEFAULT_VALUES = defaultToggleValues(HTML_TOGGLES)

const BASE_PARAMS = { data: { html: { attr: 'html' } }, meta: false }

export const htmlParams = (values = DEFAULT_VALUES) =>
  toggleParams(BASE_PARAMS, HTML_TOGGLES, values)

export const htmlQuery = (url, values) =>
  `url=${encodeURIComponent(url)}&${paramsQuery(htmlParams(values))}`
