import React from 'react'
import styled from 'styled-components'
import { borders, colors, radii, space, theme, transition } from 'theme'
import { Terminal as TerminalIcon } from 'lucide-react'
import Button from 'components/elements/Button/Button'
import { keepInputFocused } from './keep-input-focused'

const NerdButtonBase = styled(Button)`
  &&& {
    ${theme({
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      height: space[4],
      minHeight: space[4],
      maxHeight: space[4],
      width: space[4],
      minWidth: space[4],
      p: 0,
      borderRadius: 4,
      flexShrink: 0,
      whiteSpace: 'nowrap'
    })};
    background: ${p => (p.$active ? colors.black : 'transparent')};
    border: ${borders[1]} ${p => (p.$active ? colors.black : colors.black10)};
    box-shadow: none;
    color: ${p => (p.$active ? colors.white : colors.gray6)};
    transition: background ${transition.short}, border-color ${transition.short},
      color ${transition.short}, box-shadow ${transition.short};
  }

  &&&:hover:not(:disabled) {
    background: ${p => (p.$active ? colors.black : colors.gray1)};
    border-color: ${p => (p.$active ? colors.gray7 : colors.black20)};
    color: ${p => (p.$active ? colors.white : colors.gray7)};
    box-shadow: none;
  }

  &&&:focus-visible {
    outline: ${borders[2]} ${colors.black40};
    outline-offset: ${radii[1]};
  }
`

export const NerdButton = ({ active, onClick }) => (
  <NerdButtonBase
    $active={active}
    type='button'
    aria-label={active ? 'Hide nerd stats' : 'Show nerd stats'}
    aria-pressed={active}
    onMouseDown={keepInputFocused}
    onClick={onClick}
  >
    <TerminalIcon size={16} aria-hidden='true' />
  </NerdButtonBase>
)
