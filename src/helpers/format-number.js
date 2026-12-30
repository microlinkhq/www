export const formatNumber = n => Number(n).toLocaleString('en-US')

export const pluralize = (count, noun) =>
  `${formatNumber(count)} ${noun}${count === 1 ? '' : 's'}`

const COMPACT_NUMBER_FORMATTER = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1
})

export const formatCompactNumber = n =>
  COMPACT_NUMBER_FORMATTER.format(n).toLowerCase()
