import React from 'react'
import styled from 'styled-components'
import { rotate, dash } from 'components/keyframes'

const Spinner = styled('svg')`
  animation: ${rotate} 1.4s linear infinite;
`

const SpinnerCircle = styled('circle')`
  animation: ${dash} 1.4s ease-in-out infinite;
  stroke: ${({ $stroke }) => $stroke};
  stroke-linecap: round;
`

export const ArcSpinner = ({ stroke, className }) => (
  <Spinner
    className={className}
    width='36'
    height='36'
    viewBox='0 0 50 50'
    aria-hidden='true'
  >
    <SpinnerCircle
      $stroke={stroke}
      cx='25'
      cy='25'
      r='20'
      fill='none'
      strokeWidth='4'
    />
  </Spinner>
)
