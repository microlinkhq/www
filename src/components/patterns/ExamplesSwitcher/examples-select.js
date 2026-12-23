import styled, { css } from 'styled-components'
import { ChevronDown } from 'lucide-react'
import { colors, theme, touchTargets } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

import {
  EXAMPLE_DESCRIPTION_STYLE,
  EXAMPLE_TITLE_STYLE,
  SECONDARY_FOCUS_RING
} from './styles'

const CHEVRON_RESERVE = 4

const Select = styled.select(
  EXAMPLE_TITLE_STYLE,
  theme({
    appearance: 'none',
    cursor: 'pointer',
    touchAction: 'manipulation',
    width: '100%',
    bg: 'pinkest',
    color: 'black',
    border: 0,
    borderRadius: 0,
    boxShadow: 'none',
    minHeight: touchTargets.minHeight,
    p: 0,
    pr: CHEVRON_RESERVE,
    m: 0
  }),
  css`
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      ${SECONDARY_FOCUS_RING}
    }
  `
)

const CARD_STYLE = theme({
  display: ['block', 'block', 'none', 'none'],
  minWidth: 0,
  bg: 'pinkest',
  border: 1,
  borderColor: 'secondary',
  borderRadius: 3,
  boxShadow: `inset 0 0 0 1px ${colors.secondary}`,
  p: 3
})

const DESCRIBED_CARD_STYLE = theme({ textAlign: 'left' })

const CHEVRON_STYLE = theme({
  display: 'flex',
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  alignItems: 'center',
  color: 'black',
  pointerEvents: 'none'
})

const ExamplesSelect = ({
  label,
  panels,
  activeIndex,
  onSelect,
  withDescription
}) => (
  <Box css={[CARD_STYLE, withDescription && DESCRIBED_CARD_STYLE]}>
    <Box
      css={theme({
        position: 'relative',
        mb: withDescription ? 1 : undefined
      })}
    >
      <Select
        aria-label={label}
        value={activeIndex}
        onChange={event => onSelect(Number(event.target.value))}
      >
        {panels.map((panel, index) => (
          <option key={panel.id} value={index}>
            {panel.title}
          </option>
        ))}
      </Select>
      <Flex aria-hidden='true' css={CHEVRON_STYLE}>
        <ChevronDown size={18} strokeWidth={2.25} />
      </Flex>
    </Box>
    {withDescription && (
      <Text aria-live='polite' css={EXAMPLE_DESCRIPTION_STYLE}>
        {panels[activeIndex].description}
      </Text>
    )}
  </Box>
)

export default ExamplesSelect
