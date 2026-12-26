import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import Text from 'components/elements/Text'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import {
  GradientText,
  Section,
  SectionHeader
} from 'components/patterns/ProductStory'

import { TESTED_AT, TESTED_REQUESTS } from './tested-requests'

const EDITOR_HEIGHT = 200

const TESTED_ON = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC'
}).format(new Date(TESTED_AT))

const FULL_WIDTH_EDITOR = {
  '& > div, & > div > div:first-child': { width: '100%' }
}

const TestedRequest = ({ title, description, request, response }) => (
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
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: [
          'minmax(0, 1fr)',
          'minmax(0, 1fr)',
          'repeat(2, minmax(0, 1fr))'
        ],
        alignItems: 'start',
        gap: 3
      })}
    >
      <Box css={[theme({ minWidth: 0 }), FULL_WIDTH_EDITOR]}>
        <MultiCodeEditorInteractive height={EDITOR_HEIGHT} mqlCode={request} />
      </Box>
      <CodeEditor autoHeight language='json' title='response.json'>
        {JSON.stringify(response, null, 2)}
      </CodeEditor>
    </Box>
  </Box>
)

export const TestedRequests = () => (
  <Section id='tested'>
    <SectionHeader
      title={
        <>
          Tested on the <GradientText>live&nbsp;API</GradientText>.
        </>
      }
      caption={
        <>
          We ran each of these requests on{' '}
          <time dateTime={TESTED_AT}>{TESTED_ON}</time>, and this is what came
          back, with long values cut at the “…” and some fields left out. Copy
          one or press play to run it&nbsp;yourself.
        </>
      }
    />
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
      {TESTED_REQUESTS.map(({ id, ...tested }) => (
        <TestedRequest key={id} {...tested} />
      ))}
    </Box>
  </Section>
)
