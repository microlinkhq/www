const NEEDS_QUOTES = /[",\r\n]/

const toCell = value => {
  const text = String(value ?? '')
  return NEEDS_QUOTES.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export const toCsv = (columns, rows) =>
  [columns, ...rows].map(row => `${row.map(toCell).join(',')}\r\n`).join('')
