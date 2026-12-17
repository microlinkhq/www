import React, { useMemo } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { fontsOf, paletteOf, typeLevelsOf } from 'helpers/design-md-tokens'
import { inkOn, PREVIEW_SURFACE } from 'components/pages/design-md/shared'
import {
  fontStackOf,
  useBrandFonts
} from 'components/pages/design-md/use-brand-fonts'

const COLOR_FIELDS = [
  'primary',
  'accent',
  'background',
  'surface',
  'text',
  'textMuted',
  'border',
  'inverse'
]
const BUTTON_VARIANTS = ['primary', 'secondary']
const MAX_FONTS = 2
const MAX_TYPE_LEVELS = 3
const FONT_SAMPLE = 'Aa'
const LOGO_HEIGHT = '28px'
const SWATCH_HEIGHT = '56px'

const SECTION_CSS = theme({
  px: 3,
  py: 2,
  borderTop: 1,
  borderTopColor: 'black05'
})

const px = value => `${value}px`

export const brandColorsOf = colors =>
  COLOR_FIELDS.filter(field => colors?.[field]).map(field => [
    field,
    colors[field]
  ])

export const brandButtonsOf = components =>
  BUTTON_VARIANTS.filter(variant => components?.button?.[variant]).map(
    variant => [variant, components.button[variant]]
  )

export const buttonStyleOf = (button, fontFamily) => ({
  background: button.background ?? 'transparent',
  color: button.color ?? 'inherit',
  border: button.border ?? 'none',
  borderRadius: px(button.radius ?? 0),
  padding: Array.isArray(button.padding)
    ? button.padding.map(px).join(' ')
    : undefined,
  fontSize: button.size ? px(button.size) : undefined,
  fontWeight: button.weight ?? undefined,
  fontFamily
})

export const hasBrand = brand =>
  Boolean(
    brand &&
      (brand.logo?.icon?.url ||
        brand.logo?.wordmark?.url ||
        brandColorsOf(brand.colors).length > 0)
  )

export const weightRangeOf = weights =>
  Array.isArray(weights) && weights.length > 0
    ? [...new Set([weights[0], weights[weights.length - 1]])].join('–')
    : null

const Label = ({ children }) => (
  <Text
    as='span'
    css={theme({ fontSize: 0, fontFamily: 'mono', color: 'black60' })}
  >
    {children}
  </Text>
)

const Section = ({ title, children }) => (
  <Box css={SECTION_CSS}>
    <Box css={theme({ pb: 2 })}>
      <Label>{title}</Label>
    </Box>
    {children}
  </Box>
)

const Identity = ({ brand }) => {
  const { icon, wordmark } = brand.logo ?? {}
  const background = brand.colors?.background ?? PREVIEW_SURFACE
  return (
    <Flex
      css={theme({ alignItems: 'center', gap: 3, px: 3, py: 2 })}
      style={{ background, color: inkOn(background) }}
    >
      {[icon, wordmark]
        .filter(media => media?.url)
        .map(media => (
          <Box
            key={media.url}
            as='img'
            src={media.url}
            alt=''
            loading='lazy'
            css={theme({ height: LOGO_HEIGHT, maxWidth: '50%' })}
          />
        ))}
      {brand.colorScheme && (
        <Box css={theme({ ml: 'auto' })}>
          <Label>{brand.colorScheme}</Label>
        </Box>
      )}
    </Flex>
  )
}

const Colors = ({ colors }) => {
  const palette = paletteOf(colors)
  return (
    <Section title='colors'>
      <Box
        css={theme({
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))',
          gap: 2
        })}
      >
        {brandColorsOf(colors).map(([field, value]) => (
          <Flex
            key={field}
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
            <Text
              as='span'
              css={theme({ fontSize: 0, fontFamily: 'mono', color: 'inherit' })}
            >
              {value}
            </Text>
          </Flex>
        ))}
      </Box>
      {palette.length > 0 && (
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
      )}
    </Section>
  )
}

const Typography = ({ typography, fonts }) => {
  const levels = typeLevelsOf(typography?.scale).slice(0, MAX_TYPE_LEVELS)
  return (
    <Section title='typography'>
      <Flex css={theme({ gap: 4, flexWrap: 'wrap', alignItems: 'center' })}>
        {fonts.map(font => (
          <Flex
            key={font.family}
            css={theme({ alignItems: 'center', gap: 2, minWidth: 0 })}
          >
            <Text
              as='span'
              css={theme({ fontSize: 3, lineHeight: 0, color: 'black' })}
              style={{ fontFamily: fontStackOf(fonts, font.family) }}
            >
              {FONT_SAMPLE}
            </Text>
            <Flex css={theme({ flexDirection: 'column', minWidth: 0 })}>
              <Text as='span' css={theme({ fontSize: 1, color: 'black' })}>
                {font.family}
              </Text>
              <Label>
                {[font.role, weightRangeOf(font.weights)]
                  .filter(Boolean)
                  .join(' · ')}
              </Label>
            </Flex>
          </Flex>
        ))}
        {levels.length > 0 && (
          <Label>
            {levels
              .map(([level]) => `${level} ${typography.scale[level].size}px`)
              .join(' · ')}
          </Label>
        )}
      </Flex>
    </Section>
  )
}

const Components = ({ components, fontFamily }) => {
  const buttons = brandButtonsOf(components)
  if (buttons.length === 0) return null
  return (
    <Section title='components'>
      <Flex css={theme({ gap: 3, flexWrap: 'wrap', alignItems: 'center' })}>
        {buttons.map(([variant, button]) => (
          <Box
            key={variant}
            as='span'
            css={theme({ display: 'inline-block', lineHeight: 0 })}
            style={buttonStyleOf(button, fontFamily)}
          >
            {variant} button
          </Box>
        ))}
      </Flex>
    </Section>
  )
}

export const BrandOutput = ({ brand }) => {
  const fonts = useMemo(
    () => fontsOf(brand.typography).slice(0, MAX_FONTS),
    [brand.typography]
  )
  useBrandFonts(fonts)
  const fontFamily = fonts[0] ? fontStackOf(fonts, fonts[0].family) : undefined
  return (
    <Box css={theme({ overflow: 'auto' })}>
      <Identity brand={brand} />
      <Colors colors={brand.colors} />
      {fonts.length > 0 && (
        <Typography typography={brand.typography} fonts={fonts} />
      )}
      <Components components={brand.components} fontFamily={fontFamily} />
    </Box>
  )
}
