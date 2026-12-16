import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { EmptySlot, Mono, Section } from './shared'
import { CopyButton } from './copy'

const MAX_TILE_HEIGHT = 64
const MAX_TILE_WIDTH = 200
const MIN_TILE_WIDTH = 120
const TILE_HEIGHT = MAX_TILE_HEIGHT + 32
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
    height: `${TILE_HEIGHT}px`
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

const MissingTile = ({ label }) => (
  <Flex css={theme({ flexDirection: 'column', gap: 1, minWidth: 0 })}>
    <EmptySlot
      style={{
        flex: 1,
        minHeight: `${TILE_HEIGHT}px`,
        minWidth: `${MIN_TILE_WIDTH * 2}px`
      }}
    >
      No {label.toLowerCase()} found
    </EmptySlot>
    <Mono>{label.toLowerCase()} · not found</Mono>
  </Flex>
)

export const Logo = ({ brand }) => {
  const isPresent = variant => Boolean(brand.logo?.[variant]?.url)
  const found = VARIANTS.filter(([variant]) => isPresent(variant)).length
  return (
    <Section title='Logo' hint={`${found} of ${VARIANTS.length} found`}>
      <Flex css={theme({ gap: 3, flexWrap: 'wrap' })}>
        {VARIANTS.map(([variant, label]) =>
          isPresent(variant)
            ? (
              <LogoTile key={variant} label={label} media={brand.logo[variant]} />
              )
            : (
              <MissingTile key={variant} label={label} />
              )
        )}
      </Flex>
    </Section>
  )
}
