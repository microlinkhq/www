import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import { BackgroundDebugger } from 'components/patterns/BackgroundDebugger'
import { Silk } from 'components/patterns/Silk'
import { layout, theme } from 'theme'

const SILK_PURPLE = '#5227ff'
const DEBUG_BACKGROUND = false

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

const Backdrop = styled(Silk)`
  ${theme({ position: 'absolute', width: '100%', height: '100%' })};
  top: 0;
  left: 0;
  z-index: -1;
`

export const HeroBackdrop = ({ children, ...props }) => (
  <Panel {...props}>
    <BackgroundDebugger
      enabled={DEBUG_BACKGROUND}
      initial={{ id: 'silk', props: { color: SILK_PURPLE } }}
    >
      <Backdrop color={SILK_PURPLE} dpr={1} />
    </BackgroundDebugger>
    {children}
  </Panel>
)
