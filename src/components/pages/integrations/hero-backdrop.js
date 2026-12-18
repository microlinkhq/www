import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import { Aurora } from 'components/patterns/Aurora'
import { gradientStops, layout, theme } from 'theme'

const BRAND_STOPS = gradientStops.map(([, color]) => color)

const Panel = styled(Box)`
  ${theme({
    position: 'relative',
    display: 'flex',
    justifyContent: 'center',
    width: '100%',
    maxWidth: layout.large,
    pt: [3, 3, 4, 4],
    px: [2, 2, 4, 4],
    bg: 'pinkest',
    borderRadius: 4
  })};
  overflow: hidden;
  isolation: isolate;
`

const Backdrop = styled(Aurora)`
  ${theme({ position: 'absolute', width: '100%', height: '100%' })};
  top: 0;
  left: 0;
  z-index: -1;
`

export const HeroBackdrop = ({ children, ...props }) => (
  <Panel {...props}>
    <Backdrop
      lightMode
      colorStops={BRAND_STOPS}
      direction='bottom'
      layers={3}
      height={0.55}
      blend={0.6}
      speed={0.6}
      dpr={1}
    />
    {children}
  </Panel>
)
