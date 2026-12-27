import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import Text from 'components/elements/Text'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'

const EDITOR_HEIGHT = 200

export const SideBySide = ({ children }) => (
  <Box
    css={theme({
      display: 'grid',
      gridTemplateColumns: [
        'minmax(0, 1fr)',
        'minmax(0, 1fr)',
        'repeat(2, minmax(0, 1fr))'
      ],
      alignItems: 'start',
      gap: 3,
      width: '100%'
    })}
  >
    {children}
  </Box>
)

export const RequestAndResponse = ({
  request,
  response,
  height = EDITOR_HEIGHT
}) => (
  <SideBySide>
    <Box
      css={theme({
        minWidth: 0,
        '& > div, & > div > div:first-child': { width: '100%' }
      })}
    >
      <MultiCodeEditorInteractive height={height} mqlCode={request} />
    </Box>
    <CodeEditor autoHeight language='json' title='response.json'>
      {JSON.stringify(response, null, 2)}
    </CodeEditor>
  </SideBySide>
)

const RequestExample = ({ title, description, request, response }) => (
  <Box as='li' css={theme({ minWidth: 0 })}>
    <Text
      as='h3'
      css={theme({ m: 0, fontSize: 2, fontWeight: 'bold', lineHeight: 1 })}
    >
      {title}
    </Text>
    <Text css={theme({ pt: 2, pb: 3, fontSize: 1, lineHeight: 2 })}>
      {description}
    </Text>
    <RequestAndResponse request={request} response={response} />
  </Box>
)

export const RequestExamples = ({ examples }) => (
  <Box
    as='ul'
    css={theme({
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      gap: [4, 4, 5, 5],
      listStyle: 'none',
      p: 0,
      m: 0
    })}
  >
    {examples.map(({ id, ...example }) => (
      <RequestExample key={id} {...example} />
    ))}
  </Box>
)
