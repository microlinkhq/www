import { wrapLinesWithHighlight } from 'components/elements/CodeEditor/CodeEditor'
import { highlightSource } from 'components/elements/CodeEditor/highlight-source'
import Box from 'components/elements/Box'
import React from 'react'

import { LANGUAGE_MAP } from './language-map'
import { Content } from './content'
import { viewPanelProps } from './view-navigation'

function InteractiveCodeEditor ({ viewsId, activeLanguage, code }) {
  const langClass = LANGUAGE_MAP[activeLanguage] || 'javascript'

  return (
    <Box
      css={{
        position: 'relative',
        width: '100%',
        height: '100%'
      }}
      aria-label='Code editor'
      {...viewPanelProps(viewsId, 'code')}
      aria-describedby='code-editor-help'
    >
      <Content
        as='pre'
        role='presentation'
        aria-hidden={false}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          margin: 0,
          pointerEvents: 'auto',
          overflow: 'auto'
        }}
      >
        <code
          className={`language-${langClass}`}
          dangerouslySetInnerHTML={{
            __html: wrapLinesWithHighlight(highlightSource(code, langClass))
          }}
        />
      </Content>
    </Box>
  )
}

export default InteractiveCodeEditor
