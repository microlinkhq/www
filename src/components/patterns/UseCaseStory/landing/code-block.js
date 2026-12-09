import { theme } from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import Text from 'components/elements/Text'
import { withBrandLogos } from 'components/patterns/BrandName'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'

import { inline } from './inline-links'
import { mqlCodeFor } from './request'
import { ACCENT } from '../use-cases'

export const CodeStep = styled(Text)`
  ${theme({
    fontFamily: 'mono',
    fontSize: 0,
    fontWeight: 'bold',
    letterSpacing: '0.04em',
    textTransform: 'uppercase'
  })}
`

const StepLabel = ({ children }) => (
  <CodeStep css={theme({ color: ACCENT.text, pb: 2, display: 'block' })}>
    {withBrandLogos(children)}
  </CodeStep>
)

const StepNote = ({ children }) => (
  <Text
    as='p'
    css={theme({ color: 'black70', fontSize: 1, lineHeight: 2, pt: 3 })}
  >
    {inline(children)}
  </Text>
)

export const CodeBlock = ({ step, language = 'js', note, children }) => (
  <Box css={theme({ width: '100%', minWidth: 0 })}>
    <StepLabel>{step}</StepLabel>
    <CodeEditor
      language={language}
      autoHeight
      showFade={false}
      blinkCursor={false}
      css={theme({ width: '100%', maxWidth: '100%' })}
    >
      {children}
    </CodeEditor>
    {note && <StepNote>{note}</StepNote>}
  </Box>
)

export const RequestBlock = ({ step, request, note }) => (
  <Box
    css={theme({
      width: '100%',
      minWidth: 0,
      '& > div, & > div > div:first-child': { width: '100%' }
    })}
  >
    <StepLabel>{step}</StepLabel>
    <MultiCodeEditorInteractive mqlCode={mqlCodeFor(request)} />
    {note && <StepNote>{note}</StepNote>}
  </Box>
)
