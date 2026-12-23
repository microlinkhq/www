import React from 'react'
import styled from 'styled-components'
import { colors, theme } from 'theme'
import { ArcSpinner } from 'components/patterns/ArcSpinner'

const Overlay = styled('div')`
  ${theme({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  })};
  background: ${({ $dim }) => ($dim ? colors.black60 : 'transparent')};
  pointer-events: none;
`

export const LoadingOverlay = ({ dim, label }) => (
  <Overlay $dim={dim} aria-label={label} role='status'>
    <ArcSpinner stroke={colors.white90} />
  </Overlay>
)
