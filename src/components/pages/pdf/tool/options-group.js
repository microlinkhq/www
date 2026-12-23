import React from 'react'
import { ChevronDown } from 'lucide-react'

import { AdvancedToggle } from 'components/patterns/Tools/AdvancedToggle'
import { PanelSection } from 'components/patterns/Tools/layout'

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
