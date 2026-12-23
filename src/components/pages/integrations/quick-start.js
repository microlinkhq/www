import React from 'react'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'

import { theme } from 'theme'

export const QuickStart = ({
  label,
  labelColor = 'black50',
  ariaLabel,
  standalone,
  children
}) => (
  <Box
    id='install'
    css={theme({
      pt: standalone ? [4, 4, 5, 5] : undefined,
      pb: standalone ? [3, 3, 4, 4] : undefined,
      width: '100%',
      maxWidth: standalone ? '480px' : undefined,
      minWidth: 0
    })}
  >
    <Caps
      css={theme({
        color: labelColor,
        fontWeight: 'bold',
        fontSize: 0,
        letterSpacing: 2,
        pb: 2
      })}
    >
      {label}
    </Caps>
    <CodeEditor
      language='shell'
      autoHeight
      showFade={false}
      showTitle={false}
      blinkCursor
      css={theme({
        width: '100%',
        maxWidth: '100%',
        textAlign: standalone ? 'left' : undefined
      })}
      aria-label={ariaLabel}
    >
      {children}
    </CodeEditor>
  </Box>
)
