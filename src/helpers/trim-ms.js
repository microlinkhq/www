export const trimMs = str => str.replace(/ms|s/, '')

export const formatTimingStat = pretty => ({
  value: trimMs(pretty),
  unit: pretty.endsWith('ms') ? 'ms' : 'secs'
})
