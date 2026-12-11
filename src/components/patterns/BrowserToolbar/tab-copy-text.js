import { nerdStatsSections } from 'components/patterns/NerdStats/NerdStats'

const textValue = ({ key, value }, stats) =>
  typeof value === 'string' || typeof value === 'number' ? value : stats[key]

const headersText = stats =>
  nerdStatsSections(stats)
    .map(({ label, entries }) =>
      [
        label,
        ...entries.map(entry => `${entry.label}: ${textValue(entry, stats)}`)
      ].join('\n')
    )
    .join('\n\n')

const COPY_SOURCES = {
  browser: { label: 'Copy API URL', text: ({ apiUrl }) => apiUrl },
  code: { label: 'Copy code', text: ({ code }) => code },
  response: { label: 'Copy response', text: ({ response }) => response },
  headers: {
    label: 'Copy headers',
    text: ({ stats }) => (stats ? headersText(stats) : null)
  }
}

export const tabCopy = (tab, content) => {
  const { label, text } = COPY_SOURCES[tab]
  return { label, text: text(content) || null }
}
