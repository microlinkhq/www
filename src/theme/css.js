import { css as styledSystemCss } from '@techstack/styled-system'

const isStyleBlock = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const withoutContrastOverColor = styles => {
  if (!isStyleBlock(styles)) return styles
  const hasColor = styles.color != null

  return Object.fromEntries(
    Object.entries(styles).map(([key, value]) => [
      hasColor && key === 'bg' ? 'backgroundColor' : key,
      withoutContrastOverColor(value)
    ])
  )
}

export const css = styles => styledSystemCss(withoutContrastOverColor(styles))
