import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { splitParagraphs, statsLabel } from './text-body'
import {
  HeroViewport,
  Notice,
  PADDED_SCROLL
} from 'components/patterns/BrowserHero/viewport'

const READING_WIDTH = '68ch'

const EMPTY_NOTICE = 'No readable text matched on this page.'

const StatsLine = ({ stats }) => (
  <Box
    aria-live='polite'
    css={theme({
      px: [3, 3, 4, 4],
      py: 2,
      borderBottom: 1,
      borderBottomColor: 'black05',
      fontFamily: 'mono',
      fontSize: 0,
      color: 'black60',
      textAlign: 'left'
    })}
  >
    {statsLabel(stats)}
  </Box>
)

const ReadableText = ({ content }) => (
  <Box as='article' css={theme({ maxWidth: READING_WIDTH, mx: 'auto' })}>
    {splitParagraphs(content).map((paragraph, index) => (
      <Text
        key={index}
        as='p'
        css={theme({
          color: 'black80',
          pb: 3,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word'
        })}
      >
        {paragraph}
      </Text>
    ))}
  </Box>
)

export const Viewport = ({ content, stats, isLoading, ...frame }) => {
  const isEmpty = stats.items === 0

  return (
    <HeroViewport
      {...frame}
      isLoading={isLoading}
      label='Readable text'
      header={<StatsLine stats={stats} />}
      scrollStyle={PADDED_SCROLL}
    >
      {isEmpty
        ? (
          <Notice>{isLoading ? '' : EMPTY_NOTICE}</Notice>
          )
        : (
          <ReadableText content={content} />
          )}
    </HeroViewport>
  )
}
