import { colors, theme, transition } from 'theme'
import styled, { css } from 'styled-components'

import Flex from 'components/elements/Flex'

const actionStyle = css`
  ${theme({
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    py: '10px',
    px: 3,
    borderRadius: 2,
    fontSize: 1,
    fontWeight: 'bold',
    fontFamily: 'inherit',
    lineHeight: 'inherit',
    m: 0,
    border: 0,
    cursor: 'pointer',
    flex: 1,
    textAlign: 'center'
  })}
  text-decoration: none;
  transition: background ${transition.short}, box-shadow ${transition.short};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  @media (prefers-reduced-motion: no-preference) {
    transition: background ${transition.short}, box-shadow ${transition.short},
      transform ${transition.short};

    &:active {
      transform: scale(0.97);
    }
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

export const ActionButton = styled(Flex).attrs({
  as: 'button',
  type: 'button'
})`
  ${actionStyle}
`

export const ActionLink = styled(Flex).attrs({ as: 'a' })`
  ${actionStyle}
`
