import { css as styledSystemCss } from '@techstack/styled-system'

const MIN_SIZES = ['minWidth', 'minHeight', 'minW', 'minH']
const ZERO = '0px'

const isStyleBlock = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const mapValues = (object, transform) =>
  Object.fromEntries(
    Object.entries(object).map(([key, value]) => [key, transform(value)])
  )

const keepZero = size => {
  if (Array.isArray(size)) return size.map(keepZero)
  if (isStyleBlock(size)) return mapValues(size, keepZero)
  return size === 0 || size === '0' ? ZERO : size
}

export const withZeroMinSizes = styles => {
  const names = MIN_SIZES.filter(name => name in styles)
  if (names.length === 0) return styles

  return {
    ...styles,
    ...Object.fromEntries(names.map(name => [name, keepZero(styles[name])]))
  }
}

export const withoutContrastOverColor = styles => {
  if (styles.color == null || styles.bg == null) return styles
  const alias = 'bgColor' in styles ? 'backgroundColor' : 'bgColor'

  return Object.fromEntries(
    Object.entries(styles).map(([key, value]) => [
      key === 'bg' ? alias : key,
      value
    ])
  )
}

export const withStyleFixes = styles =>
  withZeroMinSizes(withoutContrastOverColor(styles))

const inEveryBlock = styles =>
  isStyleBlock(styles)
    ? mapValues(withStyleFixes(styles), inEveryBlock)
    : styles

export const css = styles => styledSystemCss(inEveryBlock(styles))
