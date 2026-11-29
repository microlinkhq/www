import { theme } from 'theme'
import React from 'react'
import styled from 'styled-components'

const STRENGTH = 1.5
const DEBUG = false

const LAYER_STOPS = [
  {
    blur: 0.041,
    mask: 'transparent 0%, black 20%, black 40%, transparent 60%'
  },
  {
    blur: 0.071,
    mask: 'transparent 20%, black 40%, black 60%, transparent 80%'
  },
  {
    blur: 0.125,
    mask: 'transparent 40%, black 60%, black 80%, transparent 100%'
  },
  {
    blur: 0.216,
    mask: 'transparent 60%, black 80%, black 100%'
  },
  {
    blur: 0.375,
    mask: 'transparent 80%, black 100%'
  }
]

const BAND_HEIGHT = [56, 56, 64, 64]

const layers = LAYER_STOPS.map(({ blur, mask }) => ({
  blur: `${blur * STRENGTH}rem`,
  mask
}))

const bandHeight = BAND_HEIGHT.map(height => `${height * STRENGTH}px`)

const Root = styled.div.attrs({
  'aria-hidden': true,
  className: 'hidden-print'
})`
  pointer-events: none;
  ${DEBUG ? 'outline: 2px solid red; outline-offset: -2px;' : ''}

  ${theme({
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    height: bandHeight,
    zIndex: 10
  })};
`

const Inner = styled.div`
  position: relative;
  width: 100%;
  height: 100%;
`

const Layer = styled.div`
  position: absolute;
  inset: 0;
  backdrop-filter: blur(${props => props.$blur});
  -webkit-backdrop-filter: blur(${props => props.$blur});
  mask-image: linear-gradient(to bottom, ${props => props.$mask});
  -webkit-mask-image: linear-gradient(to bottom, ${props => props.$mask});
`

const GradualBlur = () => (
  <Root>
    <Inner>
      {layers.map(({ blur, mask }) => (
        <Layer key={mask} $blur={blur} $mask={mask} />
      ))}
    </Inner>
  </Root>
)

export default GradualBlur
