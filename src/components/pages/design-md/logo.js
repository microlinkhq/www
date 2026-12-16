import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { Missing, Mono, Section } from './shared'
import { CopyButton } from './copy'

const MAX_TILE_HEIGHT = 64
const MAX_TILE_WIDTH = 200
const MIN_TILE_WIDTH = 120
const VARIANTS = [
  ['icon', 'Icon'],
  ['wordmark', 'Wordmark'],
  ['dark', 'Dark']
]

const LIGHT_TILE = '#FFFFFF'
const DARK_TILE = '#111111'

const sizeLabel = media =>
  [
    media.type,
    media.width && media.height ? `${media.width}×${media.height}` : undefined
  ]
    .filter(Boolean)
    .join(' · ')

const TileButton = styled(CopyButton)`
  ${theme({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    p: 3,
    border: 1,
    borderColor: 'black10',
    flex: `1 1 ${MIN_TILE_WIDTH}px`,
    height: `${MAX_TILE_HEIGHT + 32}px`
  })}
`

const TileRow = styled(Flex)`
  ${theme({ borderRadius: 3, overflow: 'hidden', flexWrap: 'wrap' })}
`

const Tile = ({ background, media, label }) => (
  <TileButton value={media.url} label={`${label} URL`} style={{ background }}>
    <Box
      as='img'
      src={media.url}
      alt={label}
      loading='lazy'
      css={theme({
        maxHeight: `${MAX_TILE_HEIGHT}px`,
        maxWidth: `${MAX_TILE_WIDTH}px`,
        objectFit: 'contain'
      })}
    />
  </TileButton>
)

const LogoTile = ({ label, media }) => (
  <Flex css={theme({ flexDirection: 'column', gap: 1, minWidth: 0 })}>
    <TileRow>
      <Tile
        background={LIGHT_TILE}
        media={media}
        label={`${label} logo on light`}
      />
      <Tile
        background={DARK_TILE}
        media={media}
        label={`${label} logo on dark`}
      />
    </TileRow>
    <Mono>
      {label.toLowerCase()} · {sizeLabel(media)}
    </Mono>
  </Flex>
)

export const Logo = ({ brand }) => {
  const present = VARIANTS.filter(([variant]) => brand.logo?.[variant]?.url)
  const missing = VARIANTS.filter(([variant]) => !brand.logo?.[variant]?.url)
  return (
    <Section title='Logo' hint={`${present.length} of ${VARIANTS.length}`}>
      {present.length === 0
        ? (
          <Missing>No logo was read from this page.</Missing>
          )
        : (
          <Flex css={theme({ gap: 3, flexWrap: 'wrap' })}>
            {present.map(([variant, label]) => (
              <LogoTile key={variant} label={label} media={brand.logo[variant]} />
            ))}
          </Flex>
          )}
      {present.length > 0 && missing.length > 0 && (
        <Box css={theme({ pt: 2 })}>
          <Missing>
            Not found:{' '}
            {missing.map(([, label]) => label.toLowerCase()).join(', ')}.
          </Missing>
        </Box>
      )}
    </Section>
  )
}
