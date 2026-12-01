import { colors, space, theme } from 'theme'
import React from 'react'
import styled, { keyframes } from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

import { Pencil } from 'components/icons/PencilLine'

import { FadeIn } from 'components/pages/screenshot/preview-display-states'

const pencilSpin = keyframes`
  0% { transform: rotate(0deg); }
  75% { transform: rotate(360deg); }
  100% { transform: rotate(360deg); }
`

const PencilAnimated = styled.div`
  animation: ${pencilSpin} 1.2s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const LoadingDot = styled.span`
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: ${colors.black30};
  animation: ${keyframes`
    0%, 80%, 100% { opacity: 0.2; }
    40% { opacity: 1; }
  `} 1.4s ease-in-out infinite;

  &:nth-child(2) {
    animation-delay: 0.2s;
  }
  &:nth-child(3) {
    animation-delay: 0.4s;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    opacity: 0.5;
  }
`

export const ConversionLoading = () => (
  <FadeIn
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      flex: 1
    })}
  >
    <Box css={{ flex: '1 1 45%' }} />
    <Box css={{ color: colors.black80, marginBottom: space[3] }}>
      <PencilAnimated>
        <Pencil width='34' height='34' />
      </PencilAnimated>
    </Box>
    <Text
      css={theme({
        color: 'black80',
        fontSize: 2,
        fontFamily: 'sans'
      })}
      aria-live='polite'
    >
      Converting to markdown
    </Text>
    <Flex css={{ gap: '5px', marginTop: space[2] }}>
      <LoadingDot />
      <LoadingDot />
      <LoadingDot />
    </Flex>
    <Box css={{ flex: '1 1 55%' }} />
  </FadeIn>
)
