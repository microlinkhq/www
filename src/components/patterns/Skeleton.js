import styled, { keyframes } from 'styled-components'
import { colors, theme } from 'theme'
import { ArcSpinner } from 'components/patterns/ArcSpinner'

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

export const SkeletonSpinner = styled(ArcSpinner).attrs({
  stroke: colors.black40
})`
  z-index: 1;
`
