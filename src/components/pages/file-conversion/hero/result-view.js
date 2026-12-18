import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { Code } from 'components/elements/CodeEditor/CodeEditor'
import PdfViewer from 'components/elements/PdfViewer/PdfViewer'
import {
  MarkdownContentArea,
  highlightMarkdown
} from 'components/pages/markdown/shared'
import { truncateSource } from './conversion-result'

const TEXT_INSET = {
  px: [3, 3, 4, 4],
  pt: [3, 3, 4, 4]
}

const SOURCE_AREA_CSS = theme({ ...TEXT_INSET, pb: 0, overflowY: 'visible' })

const MarkdownView = ({ content }) => (
  <MarkdownContentArea css={SOURCE_AREA_CSS}>
    {highlightMarkdown(truncateSource(content))}
  </MarkdownContentArea>
)

const TextView = ({ content }) => (
  <MarkdownContentArea css={SOURCE_AREA_CSS}>
    {truncateSource(content.trimStart())}
  </MarkdownContentArea>
)

const HtmlView = ({ content }) => (
  <Box css={theme(TEXT_INSET)}>
    <Code language='html' wrap>
      {truncateSource(content)}
    </Code>
  </Box>
)

const PdfView = ({ content }) => (
  <PdfViewer
    key={content}
    src={content}
    showToolbar={false}
    style={{ width: '100%', display: 'block' }}
  />
)

const VIEWS = {
  markdown: MarkdownView,
  html: HtmlView,
  text: TextView,
  pdf: PdfView
}

export const ResultView = ({ result }) => {
  const View = VIEWS[result.format]
  return <View content={result.content} />
}
