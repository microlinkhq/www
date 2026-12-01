import { theme } from 'theme'
import React from 'react'

import { ToolError } from 'components/patterns/ApiError/ToolError'

import { FadeIn, PreviewEmptyState } from 'components/pages/screenshot'

export const IdlePreview = ({ forcedError, source, icon, subtext }) => (
  <FadeIn
    key={forcedError ? 'forced-error' : 'empty'}
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: ['380px', '380px', '520px'],
      px: 4,
      textAlign: 'center'
    })}
  >
    {forcedError
      ? (
        <ToolError error={forcedError} source={source} />
        )
      : (
        <PreviewEmptyState
          icon={icon}
          text='Paste your URLs and click Generate'
          subtext={subtext}
        />
        )}
  </FadeIn>
)
