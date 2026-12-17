import React from 'react'
import styled from 'styled-components'
import { getContrast, readableColor } from 'polished'
import { opaqueOver } from 'helpers/opaque-over'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

export const DARK_INK = '#000000'
export const LIGHT_INK = '#FFFFFF'
export const PREVIEW_SURFACE = '#FFFFFF'

export const inkOn = color => {
  try {
    return readableColor(
      opaqueOver(color, PREVIEW_SURFACE),
      DARK_INK,
      LIGHT_INK,
      false
    )
  } catch {
    return DARK_INK
  }
}

export const toPx = value => `${value}px`

export const plural = (count, singular, pluralForm = `${singular}s`) =>
  count === 1 ? singular : pluralForm

const MIN_GRAPHIC_CONTRAST = 1.5
const ACCENT_ROLES = ['primary', 'accent', 'text', 'inverse']

const isVisibleOnPreview = color => {
  try {
    return (
      getContrast(opaqueOver(color, PREVIEW_SURFACE), PREVIEW_SURFACE) >=
      MIN_GRAPHIC_CONTRAST
    )
  } catch {
    return false
  }
}

export const accentOf = brand =>
  ACCENT_ROLES.map(role => brand.colors?.[role]).find(isVisibleOnPreview) ??
  DARK_INK

export const LinkButton = props => (
  <Text
    as='button'
    type='button'
    css={theme({
      p: 0,
      border: 0,
      bg: 'transparent',
      color: 'link',
      fontSize: 1,
      cursor: 'pointer'
    })}
    {...props}
  />
)

export const Section = ({ title, hint, children, ...props }) => (
  <Box as='section' css={theme({ pt: 4, minWidth: 0 })} {...props}>
    <Flex
      css={theme({ alignItems: 'baseline', gap: 2, pb: 3, flexWrap: 'wrap' })}
    >
      <Text
        as='h3'
        css={theme({ fontWeight: 'bold', color: 'black', fontSize: 1 })}
      >
        {title}
      </Text>
      {hint && (
        <Text as='span' css={theme({ color: 'black60', fontSize: 0 })}>
          {hint}
        </Text>
      )}
    </Flex>
    {children}
  </Box>
)

export const Mono = ({ children, ...props }) => (
  <Text
    as='span'
    css={theme({ fontFamily: 'mono', fontSize: 0, color: 'black60' })}
    {...props}
  >
    {children}
  </Text>
)

export const EmptySlot = styled(Flex)`
  ${theme({
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    px: 3,
    border: '2px dotted',
    borderColor: 'black20',
    borderRadius: 3,
    color: 'black60',
    fontFamily: 'sans',
    fontSize: 0,
    fontStyle: 'italic'
  })}
`

export const Missing = ({ children }) => (
  <Text
    as='p'
    css={theme({ color: 'black60', fontSize: 0, fontStyle: 'italic' })}
  >
    {children}
  </Text>
)

export const Canvas = ({ brand, children, ...props }) => (
  <Box
    css={theme({
      border: 1,
      borderColor: 'black10',
      borderRadius: 3,
      p: [3, 4],
      minWidth: 0,
      overflow: 'hidden'
    })}
    style={{
      background: brand.colors?.background ?? LIGHT_INK,
      color: brand.colors?.text ?? DARK_INK
    }}
    {...props}
  >
    {children}
  </Box>
)
