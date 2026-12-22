import styled from 'styled-components'
import { borders, colors, layout, radii, theme, transition } from 'theme'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import { fadeInDown } from 'components/keyframes'

export const ACCENT = '#3e55ff'

export const METADATA_BAND = `radial-gradient(
  circle at center right,
  ${colors.blue9} 0%,
  ${colors.blue9} 48%,
  ${colors.blue8} 48%,
  ${colors.blue8} 52%,
  ${colors.blue7} 52%,
  ${colors.blue7} 65%,
  ${colors.blue6} 65%,
  ${colors.blue6} 79%,
  ${ACCENT} 79%,
  ${ACCENT} 100%
)`

export const FIRST_URL = 'https://stripe.com'

export const HERO_LAYOUT = {
  maxWidth: ['100%', '100%', '100%', `calc(${layout.large} * 1.7)`],
  mainWidth: '55%',
  secondaryWidth: '45%',
  gap: [1, 1, 1, 5]
}

export const MetaApiBar = styled(Flex)`
  background: white;
  min-width: 0;
  overflow: hidden;
  border-radius: 0 0 ${radii[5]} ${radii[5]};

  .codecopy__button {
    top: 0;
    opacity: 0.85;
    transition: opacity ${transition.short};

    &:hover {
      opacity: 1;
    }

    &::before,
    &::after {
      display: none !important;
    }
  }

  .codecopy__icon {
    fill: ${colors.black80} !important;
  }
`

export const CopyButton = styled('button')`
  ${theme({
    bg: 'transparent',
    p: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: 'black60'
  })};
  border: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color ${transition.short};

  &:hover {
    color: ${colors.black};
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: color ${transition.short}, transform ${transition.short};

    &:active {
      transform: scale(0.97);
    }
  }

  &:focus-visible {
    outline: ${borders[2]} ${colors.black40};
    outline-offset: ${radii[2]};
    border-radius: ${radii[2]};
  }

  svg.icon-check {
    animation: ${fadeInDown} 0.2s ease both;
    color: ${colors.green5};
  }
`

export { Subhead, Caption }
