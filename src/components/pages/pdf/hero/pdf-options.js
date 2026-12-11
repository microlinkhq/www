import {
  defaultToggleValues,
  paramsQuery,
  toggleParams
} from 'helpers/option-toggles'
import { SCALED_URLS } from './history'

const PDF_SCALE = 1.2

export const PDF_TOGGLES = [
  {
    name: 'landscape',
    label: 'Landscape',
    defaultValue: false,
    params: on => (on ? { pdf: { landscape: true } } : {})
  },
  {
    name: 'adblock',
    label: 'Block ads',
    defaultValue: true,
    params: on => (on ? {} : { adblock: false })
  }
]

const DEFAULT_VALUES = defaultToggleValues(PDF_TOGGLES)

const baseParams = url =>
  SCALED_URLS.includes(url) ? { pdf: true, scale: PDF_SCALE } : { pdf: true }

export const pdfParams = (url, values = DEFAULT_VALUES) =>
  toggleParams(baseParams(url), PDF_TOGGLES, values)

export const pdfQuery = (url, values) =>
  `url=${encodeURIComponent(url)}&${paramsQuery(pdfParams(url, values))}`
