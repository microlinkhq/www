import React from 'react'
import styled from 'styled-components'
import { colors, theme } from 'theme'
import Flex from 'components/elements/Flex'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { isToggleChecked, isToggleDisabled } from 'helpers/option-toggles'

const Fieldset = styled(Flex).attrs({ as: 'fieldset' })`
  ${theme({
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: ['center', 'center', 'center', 'flex-start'],
    columnGap: 3,
    pt: 3,
    px: 0,
    pb: 0,
    m: 0,
    border: 0,
    minWidth: 0
  })}
`

const Legend = styled('legend')`
  ${visuallyHiddenCss}
`

const OptionLabel = styled(Flex).attrs({ as: 'label' })`
  ${theme({
    alignItems: 'center',
    gap: 2,
    minHeight: ['44px', '44px', '32px', '32px'],
    fontFamily: 'sans',
    fontSize: 1,
    color: 'black80',
    cursor: 'pointer'
  })}
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  input {
    ${theme({ width: '16px', height: '16px', m: 0 })}
    accent-color: ${colors.link};
    cursor: pointer;
  }

  &:hover {
    ${theme({ color: 'black' })}
  }

  &:has(input:disabled) {
    ${theme({ color: 'black40' })}
    cursor: not-allowed;
  }

  input:disabled {
    cursor: not-allowed;
  }
`

export const OptionToggles = ({ label, toggles, values, onToggle }) => (
  <Fieldset>
    <Legend>{label}</Legend>
    {toggles.map(toggle => (
      <OptionLabel key={toggle.name}>
        <input
          type='checkbox'
          name={toggle.name}
          checked={isToggleChecked(toggle, values)}
          disabled={isToggleDisabled(toggle, values)}
          onChange={e => onToggle(toggle.name, e.target.checked)}
        />
        {toggle.label}
      </OptionLabel>
    ))}
  </Fieldset>
)
