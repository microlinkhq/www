import { theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import DotSpinner from 'components/elements/DotSpinner'
import Flex from 'components/elements/Flex'
import Spinner from 'components/elements/Spinner'
import Text from 'components/elements/Text'

import {
  FadeIn,
  SkeletonPulse,
  ViewportCard
} from 'components/patterns/Tools/preview-primitives'

export const HIDDEN_PRELOAD_STYLE = {
  position: 'absolute',
  opacity: 0,
  pointerEvents: 'none',
  width: 0,
  height: 0
}

export const ToolLoadingState = ({ label, maxWidth, maxHeight, children }) => (
  <FadeIn
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    })}
  >
    <Box
      css={theme({
        p: [3],
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
      })}
    >
      {children}
      <ViewportCard
        style={{
          maxWidth: `${maxWidth}px`,
          maxHeight: `${maxHeight}px`
        }}
      >
        <SkeletonPulse
          role='progressbar'
          aria-label={label}
          style={{
            width: '100%',
            height: `${maxHeight}px`
          }}
        />
      </ViewportCard>
    </Box>
    <Flex
      css={theme({
        p: 3,
        gap: 2,
        borderTop: 1,
        borderColor: 'black05',
        bg: 'white',
        justifyContent: 'center',
        alignItems: 'center'
      })}
      aria-live='polite'
      aria-label={label}
    >
      <Spinner width='20px' height='14px' />
      <Text
        css={theme({
          color: 'black50',
          fontSize: 1,
          fontFamily: 'sans'
        })}
      >
        {label}
        <DotSpinner />
      </Text>
    </Flex>
  </FadeIn>
)
