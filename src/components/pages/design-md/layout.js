import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { roundedTokensOf, spacingTokensOf } from 'helpers/design-md-tokens'
import {
  accentOf,
  EmptySlot,
  Missing,
  Mono,
  PREVIEW_SURFACE,
  Section,
  toPx
} from './shared'
import { CopyButton } from './copy'
import { Breakpoints } from './breakpoints'

const RADIUS_BOX = 48
const SHADOW_SWATCH_HEIGHT = 64
const RADIUS_OUTLINE = '2px'
const MAX_SPACING_BAR = 160
const MOTION_TRACK = 120

const Columns = ({ children }) => (
  <Box
    css={theme({
      display: 'grid',
      gridTemplateColumns: ['1fr', '1fr 1fr'],
      gap: 4,
      minWidth: 0
    })}
  >
    {children}
  </Box>
)

const Radius = ({ brand }) => {
  const accent = accentOf(brand)
  const tokens = Object.entries(roundedTokensOf(brand.layout?.radius))
  return (
    <Section title='Radius'>
      {tokens.length === 0
        ? (
          <Missing>No radius was read.</Missing>
          )
        : (
          <Flex css={theme({ gap: 3, flexWrap: 'wrap' })}>
            {tokens.map(([token, value]) => (
              <Flex
                key={token}
                css={theme({
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1
                })}
              >
                <CopyButton
                  value={value}
                  label={`radius ${token}`}
                  style={{
                    border: `${RADIUS_OUTLINE} solid ${accent}`,
                    background: PREVIEW_SURFACE,
                    width: toPx(RADIUS_BOX),
                    height: toPx(RADIUS_BOX),
                    borderRadius: value
                  }}
                />
                <Mono>
                  {token} {token === 'full' ? '' : parseFloat(value)}
                </Mono>
              </Flex>
            ))}
          </Flex>
          )}
    </Section>
  )
}

const Spacing = ({ brand }) => {
  const accent = accentOf(brand)
  const tokens = Object.entries(spacingTokensOf(brand.layout)).filter(
    ([token]) => token !== 'max-width' && token !== 'base'
  )
  const largest = Math.max(...tokens.map(([, value]) => parseFloat(value)), 1)
  return (
    <Section
      title='Spacing'
      hint={
        brand.layout?.spacing?.base
          ? `base ${brand.layout.spacing.base}px`
          : undefined
      }
    >
      {tokens.length === 0
        ? (
          <Missing>No spacing scale was read.</Missing>
          )
        : (
          <Flex
            as='ul'
            css={theme({
              flexDirection: 'column',
              gap: 1,
              m: 0,
              p: 0,
              listStyle: 'none'
            })}
          >
            {tokens.map(([token, value]) => (
              <Flex
                as='li'
                key={token}
                css={theme({ alignItems: 'center', gap: 2 })}
              >
                <Mono
                  css={theme({
                    width: '40px',
                    fontFamily: 'mono',
                    fontSize: 0,
                    color: 'black60'
                  })}
                >
                  {token}
                </Mono>
                <Box
                  css={theme({ height: '8px', borderRadius: 1 })}
                  style={{
                    background: accent,
                    width: toPx((parseFloat(value) / largest) * MAX_SPACING_BAR)
                  }}
                />
                <Mono>{parseFloat(value)}</Mono>
              </Flex>
            ))}
          </Flex>
          )}
    </Section>
  )
}

const Shadows = ({ brand }) => {
  const shadows = brand.layout?.shadows ?? []
  return (
    <Section title='Shadows' hint={`${shadows.length}`}>
      {shadows.length === 0
        ? (
          <EmptySlot style={{ minHeight: `${SHADOW_SWATCH_HEIGHT}px` }}>
            No shadows: hierarchy comes from color and borders.
          </EmptySlot>
          )
        : (
          <Flex css={theme({ gap: 3, flexWrap: 'wrap' })}>
            {shadows.map(shadow => (
              <CopyButton
                key={shadow}
                value={`box-shadow: ${shadow};`}
                label={shadow}
                css={theme({
                  width: '96px',
                  height: `${SHADOW_SWATCH_HEIGHT}px`,
                  borderRadius: 3
                })}
                style={{
                  boxShadow: shadow,
                  background:
                  brand.colors?.surface ?? brand.colors?.background ?? '#FFFFFF'
                }}
              />
            ))}
          </Flex>
          )}
    </Section>
  )
}

const MotionDot = styled(Box)`
  transition-property: transform;
`

const MotionTrack = styled(Flex)`
  @media (prefers-reduced-motion: no-preference) {
    &:hover ${MotionDot} {
      transform: translateX(${MOTION_TRACK}px);
    }
  }
`

const Motion = ({ brand }) => {
  const accent = accentOf(brand)
  const durations = brand.layout?.motion?.durations ?? []
  const easings = brand.layout?.motion?.easings ?? []
  return (
    <Section title='Motion' hint='Hover a row to play it'>
      {durations.length === 0
        ? (
          <Missing>No transitions were read.</Missing>
          )
        : (
          <Flex
            as='ul'
            css={theme({
              flexDirection: 'column',
              gap: 2,
              m: 0,
              p: 0,
              listStyle: 'none'
            })}
          >
            {durations.map((duration, index) => {
              const easing = easings[index] ?? easings[0] ?? 'ease'
              return (
                <MotionTrack
                  as='li'
                  key={`${duration}-${easing}`}
                  css={theme({ alignItems: 'center', gap: 2 })}
                >
                  <Box
                    css={theme({
                      width: `${MOTION_TRACK + 16}px`,
                      flexShrink: 0
                    })}
                  >
                    <MotionDot
                      css={theme({
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%'
                      })}
                      style={{
                        background: accent,
                        transitionDuration: `${duration}ms`,
                        transitionTimingFunction: easing
                      }}
                    />
                  </Box>
                  <Mono>
                    {duration}ms {easing}
                  </Mono>
                </MotionTrack>
              )
            })}
          </Flex>
          )}
    </Section>
  )
}

export const Layout = ({ brand }) => (
  <>
    <Columns>
      <Radius brand={brand} />
      <Spacing brand={brand} />
    </Columns>
    <Columns>
      <Shadows brand={brand} />
      <Motion brand={brand} />
    </Columns>
    <Breakpoints brand={brand} />
  </>
)
