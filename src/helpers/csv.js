import { saveBlob } from './save-blob'

const CSV_TYPE = 'text/csv;charset=utf-8'
const NEEDS_QUOTES = /[",\r\n]/

const toCell = value => {
  const text = String(value ?? '')
  return NEEDS_QUOTES.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export const toCsv = (columns, rows) =>
  [columns, ...rows].map(row => `${row.map(toCell).join(',')}\r\n`).join('')

export const saveCsv = (csv, name) =>
  saveBlob(new Blob([csv], { type: CSV_TYPE }), name)
