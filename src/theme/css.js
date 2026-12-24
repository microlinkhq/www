import { css as styledSystemCss } from '@techstack/styled-system'

const MIN_SIZES = ['minWidth', 'minHeight']
const ZERO = '0px'

const isStyleBlock = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const keepZero = size => {
  if (Array.isArray(size)) return size.map(keepZero)
  return size === 0 || size === '0' ? ZERO : size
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

const inEveryBlock = styles => {
  if (!isStyleBlock(styles)) return styles

  return Object.fromEntries(
    Object.entries(withoutContrastOverColor(styles)).map(([key, value]) => [
      key,
      MIN_SIZES.includes(key) ? keepZero(value) : inEveryBlock(value)
    ])
  )
}

export const css = styles => styledSystemCss(inEveryBlock(styles))
