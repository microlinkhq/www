import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { CopyButton } from 'components/pages/design-md/copy'
import { DARK_TILE, LIGHT_TILE } from 'components/pages/design-md/logo'
import { PaletteBar, RoleStrip } from 'components/pages/design-md/colors'
import {
  Missing,
  Mono,
  plural,
  Section
} from 'components/pages/design-md/shared'
import { logoColorsOf, logoPaletteOf, logoSummaryOf } from './logo-fields'

const TILE_HEIGHT = ['120px', '160px', '160px', '180px']
const LOGO_MAX_HEIGHT = ['56px', '80px', '80px', '96px']
const LOGO_MAX_WIDTH = '75%'

const COLOR_CAPTIONS = {
  background_color: 'background',
  color: 'text',
  alternative_color: 'second text'
}

const captionOf = field => COLOR_CAPTIONS[field]

const Tile = ({ background, logo, label }) => (
  <CopyButton
    value={logo.url}
    label={`logo URL from the ${label} tile`}
    css={theme({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: TILE_HEIGHT,
      p: 3,
      minWidth: 0
    })}
    style={{ background }}
  >
    <Box
      as='img'
      src={logo.url}
      alt={`Logo on ${label}`}
      css={theme({
        maxHeight: LOGO_MAX_HEIGHT,
        maxWidth: LOGO_MAX_WIDTH,
        objectFit: 'contain'
      })}
    />
  </CopyButton>
)

const Tiles = ({ logo }) => (
  <Box
    css={theme({
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      borderRadius: 3,
      overflow: 'hidden',
      border: 1,
      borderColor: 'black10'
    })}
  >
    <Tile background={LIGHT_TILE} logo={logo} label='light' />
    <Tile background={DARK_TILE} logo={logo} label='dark' />
  </Box>
)

const Source = ({ url }) => (
  <Flex css={theme({ pt: 2, gap: 2, alignItems: 'baseline', minWidth: 0 })}>
    <Mono style={{ flexShrink: 0 }}>from</Mono>
    <CopyButton
      value={url}
      label='logo URL'
      css={theme({ minWidth: 0, maxWidth: '100%' })}
    >
      <Mono
        title={url}
        css={theme({
          display: 'block',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontFamily: 'mono',
          fontSize: 0,
          color: 'link'
        })}
      >
        {url}
      </Mono>
    </CopyButton>
  </Flex>
)

const Palette = ({ logo }) => {
  const colors = logoColorsOf(logo)
  const palette = logoPaletteOf(logo)
  const hasColors = Object.keys(colors).length > 0
  return (
    <Section
      title='Palette'
      hint={`${palette.length} ${plural(palette.length, 'color')}`}
    >
      {hasColors
        ? (
          <RoleStrip tokens={colors} captionOf={captionOf} />
          )
        : (
          <Missing>No colors came back for this logo.</Missing>
          )}
      {palette.length > 0 && <PaletteBar palette={palette} />}
    </Section>
  )
}

export const LogoResult = ({ logo, withPalette }) => (
  <>
    <Section
      title='Logo'
      hint={logoSummaryOf(logo)}
      css={theme({ pt: 0, minWidth: 0 })}
    >
      <Tiles logo={logo} />
      <Source url={logo.url} />
    </Section>
    {withPalette && <Palette logo={logo} />}
  </>
)
