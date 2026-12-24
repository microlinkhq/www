export const formatTimingStat = pretty => ({
  value: pretty.replace(/ms|s/, ''),
  unit: pretty.endsWith('ms') ? 'ms' : 'secs'
})
