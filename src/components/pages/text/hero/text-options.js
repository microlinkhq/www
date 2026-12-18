import {
  defaultToggleValues,
  isToggleChecked,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'

const PARAGRAPH_SELECTOR = 'p'
const HEADING_SELECTOR = 'h1,h2,h3'

const selectAllWhenOn = selectorAll => on => on ? { text: { selectorAll } } : {}

const PARAGRAPHS_TOGGLE = {
  name: 'paragraphs',
  label: 'Paragraph list',
  defaultValue: false,
  params: selectAllWhenOn(PARAGRAPH_SELECTOR)
}

const HEADINGS_TOGGLE = {
  name: 'headings',
  label: 'Headings only',
  defaultValue: false,
  params: selectAllWhenOn(HEADING_SELECTOR),
  disabledWhen: values => values.paragraphs === true
}

export const TEXT_TOGGLES = [PARAGRAPHS_TOGGLE, HEADINGS_TOGGLE]

export const DEFAULT_VALUES = defaultToggleValues(TEXT_TOGGLES)

export const textParams = (values = DEFAULT_VALUES) =>
  toggleParams({ text: true, meta: false }, TEXT_TOGGLES, values)

export const textQuery = (url, values) =>
  `url=${encodeURIComponent(url)}&${paramsQuery(textParams(values))}`

export const itemNoun = (values = DEFAULT_VALUES) =>
  isToggleChecked(HEADINGS_TOGGLE, values) ? 'heading' : 'paragraph'
