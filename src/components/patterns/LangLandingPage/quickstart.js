import React from 'react'
import { layout, theme } from 'theme'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import Text from 'components/elements/Text'

import {
  CODE_FULL_WIDTH,
  CONTENT_WIDTH,
  SectionContainer,
  SectionHead
} from './shared'

const Eyebrow = ({ children, accent }) => (
  <Caps
    css={theme({
      color: accent,
      fontWeight: 'bold',
      fontSize: [0, 1, 1, 1],
      pb: [2, 2, 3, 3],
      letterSpacing: 2
    })}
  >
    {children}
  </Caps>
)

export const Quickstart = ({ quickstart, accent }) => (
  <SectionContainer id='quickstart'>
    <SectionHead
      title={quickstart.title}
      caption={quickstart.caption}
      pt={[4, 4, 5, 5]}
    />
    <Box css={theme({ width: '100%', maxWidth: CONTENT_WIDTH, mx: 'auto' })}>
      {quickstart.steps.map((step, index) => (
        <Box
          key={step.title}
          css={theme({
            pb: index === quickstart.steps.length - 1 ? 0 : [4, 4, 5, 5]
          })}
        >
          <Box css={{ textAlign: 'center' }}>
            <Eyebrow accent={accent}>
              {`Step 0${index + 1} · ${step.title}`}
            </Eyebrow>
          </Box>
          {step.description && (
            <Text
              css={theme({
                pb: [3, 3, 4, 4],
                fontSize: [1, 2, 2, 2],
                color: 'black70',
                textAlign: 'center',
                maxWidth: layout.small,
                mx: 'auto'
              })}
            >
              {step.description}
            </Text>
          )}
          <Box css={[theme({ width: '100%' }), CODE_FULL_WIDTH]}>
            <CodeEditor
              autoHeight
              language={step.code.language}
              title={step.code.title}
            >
              {step.code.source}
            </CodeEditor>
          </Box>
        </Box>
      ))}
    </Box>
  </SectionContainer>
)
