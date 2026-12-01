import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'

import MultiCodeEditor from 'components/patterns/MultiCodeEditor/MultiCodeEditor'

import {
  CODE_FULL_WIDTH,
  CONTENT_WIDTH,
  SectionContainer,
  SectionHead
} from './shared'
import { toEditorExamples } from './to-editor-examples'

export const Framework = ({ framework, highlightByLabel }) => {
  const { languages, aliases } = toEditorExamples(framework.examples, {
    highlightByLabel
  })

  return (
    <SectionContainer id='framework'>
      <SectionHead title={framework.title} caption={framework.caption} />
      <Box css={theme({ width: '100%', maxWidth: CONTENT_WIDTH, mx: 'auto' })}>
        <Box css={[theme({ width: '100%' }), CODE_FULL_WIDTH]}>
          <MultiCodeEditor languages={languages} aliases={aliases} />
        </Box>
        {framework.footnote && (
          <Text
            css={theme({
              pt: [3, 3, 4, 4],
              fontSize: [0, 0, 1, 1],
              color: 'black60',
              textAlign: 'center'
            })}
          >
            {framework.footnote.text}{' '}
            <Text
              as='code'
              css={theme({ fontFamily: 'mono', color: 'black80' })}
            >
              {framework.footnote.code}
            </Text>
          </Text>
        )}
      </Box>
    </SectionContainer>
  )
}
