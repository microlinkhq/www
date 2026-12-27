import React from 'react'
import styled from 'styled-components'
import { colors, theme, touchTargets, transition } from 'theme'
import Flex from 'components/elements/Flex'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { KINDS } from 'helpers/scrape-page'
import { KIND_DETAILS } from './kinds'

const Choice = styled('label')`
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    minHeight: [touchTargets.minHeight, '36px'],
    px: 3,
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    bg: 'white',
    color: 'black80',
    fontFamily: 'sans',
    fontSize: 1,
    cursor: 'pointer'
  })}
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: border-color ${transition.short};

  input {
    ${theme({ m: 0, width: '16px', height: '16px' })}
    accent-color: ${colors.link};
    cursor: pointer;
  }

  input:focus-visible {
    outline: none;
  }

  &:hover,
  &:has(input:checked) {
    ${theme({ borderColor: 'link' })}
  }

  &:has(input:focus-visible) {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

export const KindChoices = ({ kinds, onToggle }) => (
  <Flex
    as='fieldset'
    css={theme({
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 2,
      m: 0,
      mt: 3,
      p: 0,
      border: 0,
      minWidth: 0
    })}
  >
    <legend css={visuallyHiddenCss}>What to get from the page</legend>
    {KINDS.map(kind => (
      <Choice key={kind}>
        <input
          type='checkbox'
          name='get'
          value={kind}
          checked={kinds.includes(kind)}
          onChange={() => onToggle(kind)}
        />
        {KIND_DETAILS[kind].label}
      </Choice>
    ))}
  </Flex>
)
