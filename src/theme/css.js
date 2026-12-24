import { css as styledSystemCss } from '@techstack/styled-system'

const isStyleBlock = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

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
      inEveryBlock(value)
    ])
  )
}

export const css = styles => styledSystemCss(inEveryBlock(styles))
