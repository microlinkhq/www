import { colors, theme } from 'theme'
import React from 'react'
import { ChevronDown } from 'lucide-react'
import styled from 'styled-components'

import Flex from 'components/elements/Flex'

import { PanelSection } from 'components/patterns/Tools/layout'

const AdvancedToggle = styled(Flex).attrs({ as: 'button', type: 'button' })`
  ${theme({
    alignItems: 'center',
    gap: '6px',
    py: 2,
    px: 0,
    fontSize: 0,
    fontWeight: 'bold',
    fontFamily: 'sans',
    color: 'black60',
    cursor: 'pointer'
  })}
  background: none;
  border: none;
  width: 100%;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    color: ${colors.black80};
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }

  svg {
    transition: transform 200ms ease;
  }
`

export const OptionsGroup = ({
  title,
  contentId,
  isExpanded,
  onToggle,
  children
}) => (
  <PanelSection>
    <AdvancedToggle
      onClick={onToggle}
      aria-expanded={isExpanded}
      aria-controls={contentId}
    >
      <ChevronDown
        size={16}
        style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
      />
      {title}
    </AdvancedToggle>

    {isExpanded && children}
  </PanelSection>
)
