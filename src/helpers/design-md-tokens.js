const SCALE_NAMES = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl']
const MOTION_NAMES = ['fast', 'normal', 'slow', 'slower']
const FULL_RADIUS = '9999px'
const LINE_HEIGHT_DECIMALS = 2
const LETTER_SPACING_DECIMALS = 3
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

export const COLOR_ROLES = [
  ['primary', 'primary'],
  ['accent', 'secondary'],
  ['background', 'background'],
  ['surface', 'surface'],
  ['text', 'on-surface'],
  ['textMuted', 'on-surface-variant'],
  ['border', 'outline'],
  ['inverse', 'inverse-surface']
]

const TYPE_LEVELS = [
  ['display', 'headline-display'],
  ['h1', 'headline-lg'],
  ['h2', 'headline-md'],
  ['h3', 'headline-sm'],
  ['h4', 'title-md'],
  ['lead', 'body-lg'],
  ['body', 'body-md'],
  ['small', 'body-sm'],
  ['code', 'code']
]

const round = (value, decimals) => Number(value.toFixed(decimals))

const px = value => `${round(value, LINE_HEIGHT_DECIMALS)}px`

export const isPresent = value => value !== null && value !== undefined

const compact = object =>
  Object.fromEntries(
    Object.entries(object).filter(([, value]) => isPresent(value))
  )

const nonEmpty = object => (Object.keys(object).length > 0 ? object : undefined)

const scaleNameOf = (index, value) => SCALE_NAMES[index] ?? `step-${value}`

const sortedUnique = values => [...new Set(values)].sort((a, b) => a - b)

export const colorTokensOf = colors =>
  compact(
    Object.fromEntries(
      COLOR_ROLES.map(([field, token]) => [token, colors?.[field]])
    )
  )

const letterSpacingOf = ({ letterSpacing, size }) =>
  letterSpacing
    ? `${round(letterSpacing / size, LETTER_SPACING_DECIMALS)}em`
    : undefined

const typeTokenOf = style =>
  compact({
    fontFamily: style.font,
    fontSize: px(style.size),
    fontWeight: style.weight,
    lineHeight: style.lineHeight
      ? round(style.lineHeight / style.size, LINE_HEIGHT_DECIMALS)
      : undefined,
    letterSpacing: letterSpacingOf(style)
  })

export const typeLevelsOf = scale =>
  TYPE_LEVELS.filter(([level]) => scale?.[level]?.size > 0)

export const fontsOf = typography =>
  (typography?.fonts ?? []).filter(font => font.family)

export const paletteOf = colors =>
  (colors?.palette ?? []).filter(({ hex, usage }) => hex && isPresent(usage))

export const typographyTokensOf = scale =>
  Object.fromEntries(
    typeLevelsOf(scale).map(([level, token]) => [
      token,
      typeTokenOf(scale[level])
    ])
  )

export const roundedTokensOf = radius => {
  const steps = sortedUnique((radius?.scale ?? []).filter(value => value > 0))
  return compact({
    ...Object.fromEntries(
      steps.map((value, index) => [scaleNameOf(index, value), px(value)])
    ),
    full: radius?.full ? FULL_RADIUS : undefined
  })
}

export const spacingTokensOf = layout => {
  const steps = sortedUnique(layout?.spacing?.scale ?? [])
  return compact({
    base: isPresent(layout?.spacing?.base)
      ? px(layout.spacing.base)
      : undefined,
    ...Object.fromEntries(
      steps.map((value, index) => [scaleNameOf(index, value), px(value)])
    ),
    'max-width': isPresent(layout?.maxWidth) ? px(layout.maxWidth) : undefined
  })
}

export const motionTokensOf = motion => {
  const durations = sortedUnique(motion?.durations ?? [])
  const easings = motion?.easings ?? []
  return Object.fromEntries(
    durations.map((duration, index) => [
      MOTION_NAMES[index] ?? `duration-${duration}`,
      compact({
        duration: `${duration}ms`,
        timingFunction: easings[index] ?? easings[0]
      })
    ])
  )
}

const referenceOf = (value, colors) => {
  const match = Object.entries(colors).find(
    ([, color]) => color.toUpperCase() === String(value).toUpperCase()
  )
  return match ? `{colors.${match[0]}}` : value
}

const paddingOf = padding =>
  Array.isArray(padding) && padding.length > 0
    ? padding.map(value => px(value)).join(' ')
    : undefined

const surfaceTokenOf = (component, colors) =>
  compact({
    backgroundColor: referenceOf(component.background, colors),
    textColor: referenceOf(component.color, colors),
    rounded: isPresent(component.radius) ? px(component.radius) : undefined,
    padding: paddingOf(component.padding),
    fontSize: isPresent(component.size) ? px(component.size) : undefined,
    fontWeight: component.weight,
    border: component.border,
    shadow: component.shadow,
    height: isPresent(component.height) ? px(component.height) : undefined
  })

const stateTokenOf = (state, colors) =>
  compact({
    backgroundColor: referenceOf(state?.background, colors),
    textColor: referenceOf(state?.color, colors),
    borderColor: referenceOf(state?.borderColor, colors),
    outline: state?.outline,
    shadow: state?.shadow
  })

const withStates = (name, component, colors) => [
  [name, surfaceTokenOf(component, colors)],
  ...['hover', 'focus'].map(state => [
    `${name}-${state}`,
    stateTokenOf(component[state], colors)
  ])
]

export const componentTokensOf = (components, colors) => {
  const entries = []
  for (const variant of ['primary', 'secondary']) {
    const button = components?.button?.[variant]
    if (button) entries.push(...withStates(`button-${variant}`, button, colors))
  }
  for (const name of ['link', 'input', 'card', 'nav']) {
    const component = components?.[name]
    if (!component) continue
    const surface =
      name === 'link' ? { ...component, background: undefined } : component
    entries.push(...withStates(name, surface, colors))
  }
  return Object.fromEntries(
    entries.filter(([, token]) => Object.keys(token).length > 0)
  )
}

export const designTokensOf = (brand, { name, description }) => {
  const colors = colorTokensOf(brand.colors)
  return compact({
    version: 'alpha',
    name,
    description,
    colors: nonEmpty(colors),
    typography: nonEmpty(typographyTokensOf(brand.typography?.scale)),
    rounded: nonEmpty(roundedTokensOf(brand.layout?.radius)),
    spacing: nonEmpty(spacingTokensOf(brand.layout)),
    motion: nonEmpty(motionTokensOf(brand.layout?.motion)),
    components: nonEmpty(componentTokensOf(brand.components, colors))
  })
}
