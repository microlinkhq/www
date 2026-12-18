const COLOR_FIELDS = ['background_color', 'color', 'alternative_color']

const isPresent = value => value !== undefined && value !== null && value !== ''

const dimensionsOf = ({ width, height }) =>
  width && height ? `${width}×${height}` : undefined

export const logoSummaryOf = logo =>
  [logo.type, dimensionsOf(logo), logo.size_pretty]
    .filter(isPresent)
    .join(' · ')

export const logoColorsOf = logo =>
  Object.fromEntries(
    COLOR_FIELDS.filter(field => isPresent(logo[field])).map(field => [
      field,
      logo[field]
    ])
  )

export const logoPaletteOf = logo =>
  [...new Set(logo.palette ?? [])].filter(isPresent).map(hex => ({ hex }))
