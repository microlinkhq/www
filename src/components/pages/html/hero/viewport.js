import React, { memo, useMemo } from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { Code } from 'components/elements/CodeEditor/CodeEditor'
import { htmlSourceView, shownLabel, sizeLabel } from './html-source'
import { HeroViewport, Notice } from 'components/patterns/BrowserHero/viewport'

const EMPTY_NOTICE = 'This page returned no HTML for these options.'

const SourceHeader = styled(Flex)`
  ${theme({
    position: 'sticky',
    top: 0,
    zIndex: 1,
    justifyContent: 'space-between',
    gap: 3,
    px: [3, 3, 4, 4],
    py: 2,
    bg: 'white',
    borderBottom: 1,
    borderColor: 'black10',
    fontFamily: 'mono',
    fontSize: 0,
    color: 'black60'
  })}
  white-space: nowrap;
`

const SourceBody = styled(Box)`
  ${theme({ px: [3, 3, 4, 4], pt: 3, pb: '72px' })}

  code {
    overflow-wrap: anywhere;
  }
`

const Source = memo(function Source ({ html, bytes }) {
  const { text, isTruncated } = useMemo(() => htmlSourceView(html), [html])
  return (
    <>
      <SourceHeader>
        <span>{sizeLabel(bytes)}</span>
        {isTruncated && <span>{shownLabel(text)}</span>}
      </SourceHeader>
      <SourceBody>
        <Code language='html' wrap>
          {text}
        </Code>
      </SourceBody>
    </>
  )
})

export const Viewport = ({ result, isLoading, ...frame }) => {
  return (
    <HeroViewport {...frame} isLoading={isLoading} label='Rendered HTML'>
      {result.html
        ? (
          <Source html={result.html} bytes={result.bytes} />
          )
        : (
          <Notice>{isLoading ? '' : EMPTY_NOTICE}</Notice>
          )}
    </HeroViewport>
  )
}
