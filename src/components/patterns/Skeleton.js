import React from 'react'
import styled, { keyframes } from 'styled-components'
import { colors, theme } from 'theme'
import { rotate, dash } from 'components/keyframes'

export const shimmer = keyframes`
  0%   { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
`

export const SkeletonLines = styled('div')`
  ${theme({
    position: 'absolute',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    px: 4,
    py: 4
  })};
  inset: 0;
  pointer-events: none;
`

export const SkeletonLine = styled('div')`
  height: ${({ $h }) => $h || '12px'};
  width: ${({ $w }) => $w || '100%'};
  background: ${colors.black05};
  border-radius: 6px;
`

const Spinner = styled('svg')`
  animation: ${rotate} 1.4s linear infinite;
  z-index: 1;
`

const SpinnerCircle = styled('circle')`
  animation: ${dash} 1.4s ease-in-out infinite;
  stroke: ${colors.black40};
  stroke-linecap: round;
`

export const SkeletonSpinner = () => (
  <Spinner width='36' height='36' viewBox='0 0 50 50' aria-hidden='true'>
    <SpinnerCircle cx='25' cy='25' r='20' fill='none' strokeWidth='4' />
  </Spinner>
)
