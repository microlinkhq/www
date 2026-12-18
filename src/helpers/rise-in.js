import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { timings } from 'theme'
import { css, keyframes } from 'styled-components'

export const riseIn = keyframes`
  from { opacity: 0; transform: translateY(8px); filter: blur(3px) }
  to { opacity: 1; transform: translateY(0); filter: blur(0) }
`

export const fadeIn = keyframes`
  from { opacity: 0 }
  to { opacity: 1 }
`

const toolbarRiseIn = keyframes`
  from { opacity: 0; transform: translateY(8px) }
  to { opacity: 1; transform: translateY(0) }
`

export const riseInAnimation = (delay = '0ms') => css`
  animation: ${toolbarRiseIn} 440ms ${timings.short} ${delay} both;

  ${REDUCED_MOTION_MEDIA} {
    animation-name: ${fadeIn};
  }
`

export const RISE_IN_STEP_MS = 45

export const riseInStagger = ({ count, start = 1 }) => css`
  & > * {
    animation: ${riseIn} 440ms ${timings.short} backwards;
  }

  ${Array.from(
    { length: count },
    (_, index) => css`
      & > *:nth-child(${index + 1}) {
        animation-delay: ${(start + index) * RISE_IN_STEP_MS}ms;
      }
    `
  )}

  ${REDUCED_MOTION_MEDIA} {
    & > * {
      animation-name: ${fadeIn};
    }
  }
`

export const riseInOnScroll = css`
  @supports (animation-timeline: view()) {
    @media (prefers-reduced-motion: no-preference) {
      animation: ${toolbarRiseIn} linear both;
      animation-timeline: view();
      animation-range: entry 0px entry 240px;
    }
  }
`
