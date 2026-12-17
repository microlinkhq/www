import React, { useMemo } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import {
  COLOR_ROLES,
  fontsOf,
  paletteOf,
  typeLevelsOf
} from 'helpers/design-md-tokens'
import {
  Canvas,
  inkOn,
  PREVIEW_SURFACE,
  toPx
} from 'components/pages/design-md/shared'
import {
  fontStackOf,
  useBrandFonts
} from 'components/pages/design-md/use-brand-fonts'
import { BrandLabel } from './brand-label'

const BUTTON_VARIANTS = ['primary', 'secondary']
const LOGO_VARIANTS = ['icon', 'wordmark']
const MAX_FONTS = 2
const MAX_TYPE_LEVELS = 3
const FONT_SAMPLE = 'Aa'
const LOGO_HEIGHT = '28px'
const SWATCH_HEIGHT = '56px'
const BUTTON_MIN_HEIGHT = '32px'

const SECTION_CSS = theme({
  px: 3,
  py: 2,
  borderTop: 1,
  borderTopColor: 'black05'
})

const presentEntries = (keys, group) =>
  keys.filter(key => group?.[key]).map(key => [key, group[key]])

export const brandColorsOf = colors =>
  presentEntries(
    COLOR_ROLES.map(([field]) => field),
    colors
  )

export const brandButtonsOf = components =>
  presentEntries(BUTTON_VARIANTS, components?.button)

export const brandLogosOf = logo =>
  presentEntries(LOGO_VARIANTS, logo).filter(([, media]) => media.url)

export const buttonStyleOf = (button, fontFamily) => ({
  background: button.background ?? 'transparent',
  color: button.color ?? 'inherit',
  border: button.border ?? 'none',
  borderRadius: toPx(button.radius ?? 0),
  padding: button.padding?.map(toPx).join(' '),
  fontSize: button.size ? toPx(button.size) : undefined,
  fontWeight: button.weight ?? undefined,
  fontFamily
})

export const hasBrand = brand =>
  [
    brandLogosOf(brand?.logo),
    brandColorsOf(brand?.colors),
    paletteOf(brand?.colors),
    fontsOf(brand?.typography),
    typeLevelsOf(brand?.typography?.scale),
    brandButtonsOf(brand?.components)
  ].some(entries => entries.length > 0)

export const weightRangeOf = weights =>
  weights?.length > 0
    ? [...new Set([weights[0], weights[weights.length - 1]])].join('–')
    : null

const Section = ({ title, children }) => (
  <Box css={SECTION_CSS}>
    <Box css={theme({ pb: 2 })}>
      <BrandLabel>{title}</BrandLabel>
    </Box>
    {children}
  </Box>
)

const Identity = ({ brand }) => {
  const logos = brandLogosOf(brand.logo)
  if (logos.length === 0 && !brand.colorScheme) return null
  const background = brand.colors?.background ?? PREVIEW_SURFACE
  return (
    <Flex
      css={theme({ alignItems: 'center', gap: 3, px: 3, py: 2 })}
      style={{ background, color: inkOn(background) }}
    >
      {logos.map(([variant, media]) => (
        <Box
          key={variant}
          as='img'
          src={media.url}
          alt={`Brand ${variant}`}
          loading='lazy'
          css={theme({
            height: LOGO_HEIGHT,
            maxWidth: '50%',
            objectFit: 'contain'
          })}
        />
      ))}
      {brand.colorScheme && (
        <Box css={theme({ ml: 'auto' })}>
          <BrandLabel color='inherit'>{brand.colorScheme}</BrandLabel>
        </Box>
      )}
    </Flex>
  )
}

const Swatch = ({ field, value }) => (
  <Flex
    title={`${field} ${value}`}
    css={theme({
      flexDirection: 'column',
      justifyContent: 'flex-end',
      height: SWATCH_HEIGHT,
      px: 2,
      py: 1,
      borderRadius: 2,
      border: 1,
      borderColor: 'black10'
    })}
    style={{ background: value, color: inkOn(value) }}
  >
    <Text as='span' css={theme({ fontSize: 0, color: 'inherit' })}>
      {field}
    </Text>
    <BrandLabel color='inherit'>{value}</BrandLabel>
  </Flex>
)

const PaletteBar = ({ palette }) => (
  <Flex
    aria-hidden
    css={theme({
      mt: 2,
      height: '8px',
      borderRadius: 1,
      border: 1,
      borderColor: 'black10',
      overflow: 'hidden'
    })}
  >
    {palette.map(({ hex, usage }) => (
      <Box key={hex} style={{ background: hex, flexGrow: usage }} />
    ))}
  </Flex>
)

const Colors = ({ colors }) => {
  const swatches = brandColorsOf(colors)
  const palette = paletteOf(colors)
  if (swatches.length === 0 && palette.length === 0) return null
  return (
    <Section title='colors'>
      <Box
        css={theme({
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))',
          gap: 2
        })}
      >
        {swatches.map(([field, value]) => (
          <Swatch key={field} field={field} value={value} />
        ))}
      </Box>
      {palette.length > 0 && <PaletteBar palette={palette} />}
    </Section>
  )
}

const FontSample = ({ font, fontFamily }) => (
  <Flex css={theme({ alignItems: 'center', gap: 2, minWidth: 0 })}>
    <Text
      as='span'
      css={theme({ fontSize: 3, lineHeight: 0, color: 'black' })}
      style={{ fontFamily }}
    >
      {FONT_SAMPLE}
    </Text>
    <Flex css={theme({ flexDirection: 'column', minWidth: 0 })}>
      <Text as='span' css={theme({ fontSize: 1, color: 'black' })}>
        {font.family}
      </Text>
      <BrandLabel>
        {[font.role, weightRangeOf(font.weights)].filter(Boolean).join(' · ')}
      </BrandLabel>
    </Flex>
  </Flex>
)

const Typography = ({ scale, fonts }) => {
  const levels = typeLevelsOf(scale).slice(0, MAX_TYPE_LEVELS)
  if (fonts.length === 0 && levels.length === 0) return null
  return (
    <Section title='typography'>
      <Flex css={theme({ gap: 4, flexWrap: 'wrap', alignItems: 'center' })}>
        {fonts.map(font => (
          <FontSample
            key={font.family}
            font={font}
            fontFamily={fontStackOf(fonts, font.family)}
          />
        ))}
        {levels.length > 0 && (
          <BrandLabel>
            {levels
              .map(([level]) => `${level} ${toPx(scale[level].size)}`)
              .join(' · ')}
          </BrandLabel>
        )}
      </Flex>
    </Section>
  )
}

const Components = ({ brand, fontFamily }) => {
  const buttons = brandButtonsOf(brand.components)
  if (buttons.length === 0) return null
  return (
    <Section title='components'>
      <Canvas brand={brand}>
        <Flex css={theme({ gap: 3, flexWrap: 'wrap', alignItems: 'center' })}>
          {buttons.map(([variant, button]) => (
            <Flex
              key={variant}
              as='span'
              css={theme({
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: BUTTON_MIN_HEIGHT,
                lineHeight: 0
              })}
              style={buttonStyleOf(button, fontFamily)}
            >
              {variant} button
            </Flex>
          ))}
        </Flex>
      </Canvas>
    </Section>
  )
}

export const BrandOutput = ({ brand, maxHeight }) => {
  const fonts = useMemo(
    () => fontsOf(brand.typography).slice(0, MAX_FONTS),
    [brand.typography]
  )
  useBrandFonts(fonts)
  const fontFamily = fonts[0] ? fontStackOf(fonts, fonts[0].family) : undefined
  return (
    <Box css={theme({ maxHeight, overflow: 'auto' })}>
      <Identity brand={brand} />
      <Colors colors={brand.colors} />
      <Typography scale={brand.typography?.scale} fonts={fonts} />
      <Components brand={brand} fontFamily={fontFamily} />
    </Box>
  )
}
