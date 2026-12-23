import React from 'react'
import styled from 'styled-components'
import { colors, theme } from 'theme'
import { rotate, dash } from 'components/keyframes'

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

const Spinner = styled('svg')`
  animation: ${rotate} 1.4s linear infinite;
`

const SpinnerCircle = styled('circle')`
  animation: ${dash} 1.4s ease-in-out infinite;
  stroke: ${colors.white90};
  stroke-linecap: round;
`

export const LoadingOverlay = ({ dim }) => (
  <Overlay $dim={dim} aria-label='Loading screenshot' role='status'>
    <Spinner width='36' height='36' viewBox='0 0 50 50' aria-hidden='true'>
      <SpinnerCircle cx='25' cy='25' r='20' fill='none' strokeWidth='4' />
    </Spinner>
  </Overlay>
)
