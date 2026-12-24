import { css as styledSystemCss } from '@techstack/styled-system'

const MIN_SIZES = ['minWidth', 'minHeight', 'minW', 'minH']
const ZERO = '0px'

const isStyleBlock = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const keepZero = size => {
  if (Array.isArray(size)) return size.map(keepZero)
  if (isStyleBlock(size)) {
    return Object.fromEntries(
      Object.entries(size).map(([key, value]) => [key, keepZero(value)])
    )
  }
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

const inEveryBlock = styles => {
  if (!isStyleBlock(styles)) return styles

  return Object.fromEntries(
    Object.entries(withStyleFixes(styles)).map(([key, value]) => [
      key,
      inEveryBlock(value)
    ])
  )
}

export const css = styles => styledSystemCss(inEveryBlock(styles))
