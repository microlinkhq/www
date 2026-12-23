import { colors, theme, transition } from 'theme'
import React from 'react'
import styled from 'styled-components'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'

export const StepCard = styled(Flex)`
  ${theme({
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    p: 4,
    flex: ['0 0 calc(50% - 12px)', '0 0 calc(50% - 12px)', 1, 1],
    maxWidth: ['none', 'none', '240px', '240px']
  })}
`

export const IconCircle = styled(Flex)`
  ${theme({
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    alignItems: 'center',
    justifyContent: 'center',
    mb: 3,
    background: 'black025'
  })}
`

export const SectionIcon = ({ icon: Icon }) => (
  <IconCircle css={theme({ width: '80px', height: '80px' })}>
    <Icon size={32} color={colors.black80} />
  </IconCircle>
)

export const UseCaseCard = styled(Box)`
  ${theme({
    p: 4,
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    bg: 'white'
  })}
  transition: box-shadow ${transition.short};
  touch-action: manipulation;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }

    @media (prefers-reduced-motion: no-preference) {
      transition: box-shadow ${transition.short}, transform ${transition.short};

      &:hover {
        transform: translateY(-1px);
      }
    }
  }
`
