import React from 'react'
import styled from 'styled-components'
import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'

import { aspectRatioLabel, SIZE_PRESETS } from './shared'

const pixels = new Intl.NumberFormat('en-US')

const CELL_SPACING = { py: 3, px: [2, 3, 3, 3], textAlign: 'left' }

const HeaderCell = styled.th(
  theme({
    ...CELL_SPACING,
    borderBottom: 1,
    borderBottomColor: 'black20',
    fontWeight: 'bold',
    color: 'black60',
    fontSize: 0,
    textTransform: 'uppercase',
    letterSpacing: 1
  })
)

const RowHeader = styled.th(
  theme({
    ...CELL_SPACING,
    borderBottom: 1,
    borderBottomColor: 'black10',
    verticalAlign: 'top',
    fontWeight: 'bold',
    color: 'black'
  })
)

const Cell = styled.td(
  theme({
    ...CELL_SPACING,
    borderBottom: 1,
    borderBottomColor: 'black10',
    verticalAlign: 'top'
  })
)

const PixelCell = styled(Cell)(theme({ whiteSpace: 'nowrap' }))

const WIDE_SCREEN_CELL = {
  display: ['none', 'table-cell', 'table-cell', 'table-cell']
}

const UseHeaderCell = styled(HeaderCell)(theme(WIDE_SCREEN_CELL))

const UseCell = styled(Cell)(theme(WIDE_SCREEN_CELL))

export const SocialSizes = () => (
  <Container
    as='section'
    id='sizes'
    css={theme({
      alignItems: 'center',
      width: '100%',
      maxWidth: layout.normal,
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Subhead>Social media image sizes</Subhead>
    <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
      Every size in the size menu, and where it is used. Generate at 2x for
      sharp results on high density screens.
    </Caption>
    <Box css={theme({ width: '100%', pt: [4, 4, 5, 5], overflowX: 'auto' })}>
      <Box
        as='table'
        css={theme({
          width: '100%',
          fontFamily: 'sans',
          fontSize: [0, 1, 1, 1],
          color: 'black80',
          fontVariantNumeric: 'tabular-nums',
          borderCollapse: 'collapse'
        })}
      >
        <thead>
          <tr>
            <HeaderCell scope='col'>Size</HeaderCell>
            <HeaderCell scope='col'>Pixels</HeaderCell>
            <HeaderCell scope='col'>Ratio</HeaderCell>
            <UseHeaderCell scope='col'>Used for</UseHeaderCell>
          </tr>
        </thead>
        <tbody>
          {SIZE_PRESETS.map(preset => (
            <tr key={preset.value}>
              <RowHeader scope='row'>{preset.label}</RowHeader>
              <PixelCell>
                {pixels.format(preset.width)}&nbsp;×&nbsp;
                {pixels.format(preset.height)}
              </PixelCell>
              <Cell>{aspectRatioLabel(preset)}</Cell>
              <UseCell>{preset.use}</UseCell>
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  </Container>
)
