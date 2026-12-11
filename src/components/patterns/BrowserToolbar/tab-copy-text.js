import { nerdStatsSections } from 'components/patterns/NerdStats/NerdStats'
import { timingBars } from './timing-bars'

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

const timingText = stats =>
  timingBars(stats)
    .map(({ name, dur, share }) => `${name}  ${dur} (${share})`)
    .join('\n')

const COPY_SOURCES = {
  browser: { label: 'Copy API URL', text: ({ apiUrl }) => apiUrl },
  code: { label: 'Copy code', text: ({ code }) => code },
  data: { label: 'Copy data', text: ({ response }) => response },
  headers: {
    label: 'Copy headers',
    text: ({ stats }) => (stats ? headersText(stats) : null)
  },
  timing: { label: 'Copy timing', text: ({ stats }) => timingText(stats) }
}

export const tabCopy = (tab, content) => {
  const { label, text } = COPY_SOURCES[tab]
  return { label, text: text(content) || null }
}
