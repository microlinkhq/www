import { theme } from 'theme'
import React from 'react'

import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'

import { FadeIn } from 'components/patterns/Tools/preview-display-states'

export const DonePreview = ({
  overflowY,
  hasRateLimit,
  onReset,
  resetLabel,
  resetText,
  children
}) => (
  <FadeIn
    key='done'
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      minHeight: ['380px', '380px', '520px'],
      overflowY
    })}
  >
    <Flex
      css={theme({
        flex: 1,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        px: 4,
        textAlign: 'center',
        gap: 3
      })}
    >
      {children}
      {!hasRateLimit && (
        <Button
          onClick={onReset}
          css={theme({ mt: 2 })}
          aria-label={resetLabel}
        >
          {resetText}
        </Button>
      )}
    </Flex>
  </FadeIn>
)
