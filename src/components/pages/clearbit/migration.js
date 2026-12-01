import { layout, theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import Text from 'components/elements/Text'

import {
  Section,
  SectionHeader
} from 'components/patterns/ProductStory/section'
import { AlternativeNeedsTable } from 'components/patterns/ProductStory/alternative-needs-table'

import { MIGRATION } from './shared'

const Snippet = ({ title, language, code }) => (
  <CodeEditor title={title} language={language} css={theme({ width: '100%' })}>
    {code}
  </CodeEditor>
)

const SnippetStack = () => (
  <Box
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      gap: [3, 3, 4, 4],
      mx: 'auto',
      pb: [4, 4, 5, 5],
      width: '100%',
      maxWidth: layout.normal
    })}
  >
    <Snippet {...MIGRATION.before} language='html' />
    <Snippet {...MIGRATION.after} language='html' />
    <Snippet {...MIGRATION.server} language='javascript' />
  </Box>
)

export const Migration = () => (
  <Section id='migration' bg='pinky'>
    <SectionHeader title={MIGRATION.title} caption={MIGRATION.caption} />
    <SnippetStack />
    <AlternativeNeedsTable
      columns={MIGRATION.columns}
      rows={MIGRATION.rows}
      competitorKey='clearbit'
    />
    <Box css={theme({ pt: [3, 3, 4, 4], mx: 'auto', maxWidth: layout.normal })}>
      <Text css={theme({ fontSize: 0, color: 'black60', lineHeight: 2 })}>
        {MIGRATION.footnote}
      </Text>
    </Box>
  </Section>
)
