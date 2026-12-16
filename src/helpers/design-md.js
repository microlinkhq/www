import { getContrast, parseToRgb, rgb } from 'polished'
import { stringify } from 'yaml'
import { designTokensOf, fontsOf, paletteOf } from './design-md-tokens'

const AA_TEXT_CONTRAST = 4.5
const PALETTE_LIMIT = 12
const PERCENT = 100

export const shareOf = usage => {
  const percent = usage * PERCENT
  return percent < 1 ? '<1%' : `${Math.round(percent)}%`
}

const capitalize = word => word.charAt(0).toUpperCase() + word.slice(1)

export const brandNameOf = url => {
  const { hostname } = new URL(url)
  const [label] = hostname.replace(/^www\./, '').split('.')
  return capitalize(label)
}

export const hostnameOf = url => new URL(url).hostname.replace(/^www\./, '')

const OPAQUE = 1

export const opaqueOver = (color, backdrop) => {
  const { red, green, blue, alpha = OPAQUE } = parseToRgb(color)
  if (alpha === OPAQUE) return color
  const base = parseToRgb(backdrop)
  const blend = (channel, baseChannel) =>
    Math.round(channel * alpha + baseChannel * (OPAQUE - alpha))
  return rgb(
    blend(red, base.red),
    blend(green, base.green),
    blend(blue, base.blue)
  )
}

const contrastOf = (foreground, background) => {
  try {
    if ((parseToRgb(background).alpha ?? OPAQUE) !== OPAQUE) return undefined
    return getContrast(opaqueOver(foreground, background), background)
  } catch {
    return undefined
  }
}

export const contrastChecksOf = brand => {
  const colors = brand.colors ?? {}
  const primaryButton = brand.components?.button?.primary
  const pairs = [
    ['Text on background', colors.text, colors.background],
    ['Muted text on background', colors.textMuted, colors.background],
    ['Text on surface', colors.text, colors.surface],
    ['Primary button label', primaryButton?.color, primaryButton?.background]
  ]
  return pairs
    .map(([label, foreground, background]) => {
      const ratio = contrastOf(foreground, background)
      return {
        label,
        foreground,
        background,
        ratio,
        passes: ratio >= AA_TEXT_CONTRAST
      }
    })
    .filter(check => check.ratio !== undefined)
}

const isWritten = item => item !== undefined && item !== null && item !== false

const list = items => items.filter(isWritten).join('\n')

const fontLine = font =>
  `- **${font.family}** (${font.role ?? 'text'}): ${[
    font.source,
    font.variable ? 'variable' : undefined,
    font.weights?.length ? `weights ${font.weights.join(', ')}` : undefined,
    font.fallbacks?.length
      ? `fallbacks ${font.fallbacks.join(', ')}`
      : undefined
  ]
    .filter(Boolean)
    .join(', ')}.`

const styleLine = ([token, style]) => {
  const face = [style.fontFamily, style.fontSize].filter(Boolean).join(' ')
  const details = [
    style.fontWeight && `weight ${style.fontWeight}`,
    style.lineHeight && `line height ${style.lineHeight}`,
    style.letterSpacing && `tracking ${style.letterSpacing}`
  ].filter(Boolean)
  return `- **${token}:** ${[face, ...details].join(', ')}.`
}

const overviewOf = (brand, { name, url, fonts }) => {
  const primary = brand.colors?.primary
  const family = fonts[0]?.family
  return list([
    '## Overview',
    '',
    `${name} renders in a ${brand.colorScheme ?? 'light'} color scheme${
      primary ? ` with **${primary}** as its primary color` : ''
    }${family ? ` and **${family}** as its main typeface` : ''}.`,
    '',
    `These tokens were read from ${url} by the Microlink Brand API.`
  ])
}

const colorsOf = (tokens, brand) => {
  const palette = paletteOf(brand.colors).slice(0, PALETTE_LIMIT)
  return list([
    '## Colors',
    '',
    ...Object.entries(tokens.colors ?? {}).map(
      ([token, value]) => `- **${token}:** ${value}`
    ),
    palette.length
      ? '\nMeasured palette, by share of painted area:\n'
      : undefined,
    ...palette.map(({ hex, usage }) => `- ${hex}: ${shareOf(usage)}`)
  ])
}

const typographyOf = (tokens, fonts) =>
  list([
    '## Typography',
    '',
    ...fonts.map(fontLine),
    fonts.length ? '' : undefined,
    ...Object.entries(tokens.typography ?? {}).map(styleLine)
  ])

const layoutOf = (tokens, brand) => {
  const spacing = tokens.spacing ?? {}
  const breakpoints = brand.layout?.breakpoints ?? []
  return list([
    '## Layout',
    '',
    spacing.base ? `- Spacing base: ${spacing.base}.` : undefined,
    spacing['max-width']
      ? `- Content max width: ${spacing['max-width']}.`
      : undefined,
    breakpoints.length
      ? `- Breakpoints: ${breakpoints.map(value => `${value}px`).join(', ')}.`
      : undefined
  ])
}

const elevationOf = brand => {
  const shadows = brand.layout?.shadows ?? []
  return list([
    '## Elevation & Depth',
    '',
    shadows.length
      ? shadows.map(shadow => `- \`${shadow}\``).join('\n')
      : 'No shadows were found: hierarchy comes from color and borders.'
  ])
}

const shapesOf = tokens =>
  list([
    '## Shapes',
    '',
    ...Object.entries(tokens.rounded ?? {}).map(
      ([token, value]) => `- **${token}:** ${value}`
    )
  ])

const motionOf = tokens =>
  list([
    '## Motion & Micro-interaction',
    '',
    ...Object.entries(tokens.motion ?? {}).map(
      ([token, { duration, timingFunction }]) =>
        `- **${token}:** ${duration}${
          timingFunction ? ` \`${timingFunction}\`` : ''
        }`
    ),
    '',
    'Honor `prefers-reduced-motion`.'
  ])

const componentsOf = tokens =>
  list([
    '## Components',
    '',
    ...Object.entries(tokens.components ?? {}).map(
      ([component, values]) =>
        `- **${component}:** ${Object.entries(values)
          .map(([key, value]) => `${key} ${value}`)
          .join(', ')}`
    )
  ])

const dosAndDontsOf = checks =>
  list([
    "## Do's and Don'ts",
    '',
    '- Do use the primary color for the single most important action in a view.',
    '- Do take every value from the tokens above instead of picking new ones.',
    ...checks.map(
      ({ label, foreground, background, ratio, passes }) =>
        `- ${
          passes ? 'Do keep' : "Don't use"
        } ${label.toLowerCase()} (${foreground} on ${background}, ${ratio.toFixed(
          1
        )}:1${passes ? '' : ', below WCAG AA'}).`
    )
  ])

export const brandToDesignMd = (brand, url) => {
  const name = brandNameOf(url)
  const fonts = fontsOf(brand.typography)
  const tokens = designTokensOf(brand, {
    name,
    description: `Design system of ${hostnameOf(
      url
    )}, read by the Microlink Brand API.`
  })
  const sections = [
    overviewOf(brand, { name, url, fonts }),
    (tokens.colors || paletteOf(brand.colors).length) &&
      colorsOf(tokens, brand),
    (tokens.typography || fonts.length) && typographyOf(tokens, fonts),
    (tokens.spacing || brand.layout?.breakpoints?.length) &&
      layoutOf(tokens, brand),
    elevationOf(brand),
    tokens.rounded && shapesOf(tokens),
    tokens.motion && motionOf(tokens),
    tokens.components && componentsOf(tokens),
    dosAndDontsOf(contrastChecksOf(brand))
  ].filter(Boolean)
  return `---\n${stringify(tokens, {
    lineWidth: 0
  })}---\n\n# ${name}\n\n${sections.join('\n\n')}\n`
}
