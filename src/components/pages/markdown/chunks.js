import React from 'react'
import styled from 'styled-components'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import Text from 'components/elements/Text'
import ArrowLink from 'components/patterns/ArrowLink'
import { stripForDisplay } from 'helpers/browser-address'
import { CHUNK_EXAMPLE } from './chunk-example'
import { CHUNK_FACTS } from './content'
import { STORY_LAYOUT } from 'components/patterns/ProductStory/shared'
import Caption from 'components/patterns/Caption/Caption'
import Subhead from 'components/elements/Subhead'
import { DocumentHeader, DocumentViewer, WordCountBadge } from './shared'

const CHUNK_PREVIEW_LINES = 4

const ChunkText = styled('pre')`
  ${theme({
    m: 0,
    fontFamily: 'mono',
    fontSize: 0,
    lineHeight: 2,
    color: 'black80',
    whiteSpace: 'pre-wrap',
    display: '-webkit-box',
    overflow: 'hidden'
  })};
  word-break: break-word;
  -webkit-line-clamp: ${CHUNK_PREVIEW_LINES};
  -webkit-box-orient: vertical;
`

const ChunkItem = styled('li')`
  ${theme({ p: 3 })};

  & + & {
    ${theme({ borderTop: 1, borderTopColor: 'black05' })};
  }
`

const HeadingLabel = ({ color, children }) => (
  <Text
    forwardedAs='span'
    css={theme({ fontSize: 0, fontWeight: 'bold', color, minWidth: 0 })}
  >
    {children}
  </Text>
)

const HeadingPath = ({ headings }) =>
  headings.length
    ? (
      <HeadingLabel color='black80'>{headings.join(' › ')}</HeadingLabel>
      )
    : (
      <HeadingLabel color='black50'>Before the first heading</HeadingLabel>
      )

const ChunkCard = ({ text, tokens, headings }) => (
  <ChunkItem>
    <Flex
      css={theme({
        justifyContent: 'space-between',
        alignItems: 'baseline',
        gap: 2,
        pb: 2
      })}
    >
      <HeadingPath headings={headings} />
      <WordCountBadge css={{ fontVariantNumeric: 'tabular-nums' }}>
        {tokens} tokens
      </WordCountBadge>
    </Flex>
    <ChunkText>{text}</ChunkText>
  </ChunkItem>
)

const ChunkViewer = () => (
  <DocumentViewer forwardedAs='figure' css={theme({ m: 0, width: '100%' })}>
    <DocumentHeader css={theme({ justifyContent: 'space-between' })}>
      <Text
        forwardedAs='span'
        css={theme({ fontSize: 0, fontWeight: 'bold', minWidth: 0 })}
      >
        {stripForDisplay(CHUNK_EXAMPLE.url)}
      </Text>
      <WordCountBadge>
        {CHUNK_EXAMPLE.chunks.length} of {CHUNK_EXAMPLE.total} chunks
      </WordCountBadge>
    </DocumentHeader>
    <Box
      forwardedAs='ol'
      role='list'
      css={theme({ listStyle: 'none', p: 0, m: 0 })}
    >
      {CHUNK_EXAMPLE.chunks.map(chunk => (
        <ChunkCard key={chunk.text} {...chunk} />
      ))}
    </Box>
    <Text
      forwardedAs='figcaption'
      css={theme({
        fontSize: 0,
        color: 'black60',
        px: 3,
        py: 2,
        borderTop: 1,
        borderTopColor: 'black05'
      })}
    >
      Saved API output for the Stripe API reference, cut to{' '}
      {CHUNK_PREVIEW_LINES} lines per chunk.
    </Text>
  </DocumentViewer>
)

export const Chunks = () => (
  <Container
    as='section'
    id='chunks'
    css={theme({
      alignItems: 'center',
      width: '100%',
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 5, 5]
    })}
  >
    <Flex
      css={theme({
        width: '100%',
        maxWidth: STORY_LAYOUT.maxWidth,
        mx: 'auto',
        flexDirection: ['column', 'column', 'column', 'row'],
        alignItems: 'center',
        gap: [4, 4, 5, 5]
      })}
    >
      <Flex
        css={theme({
          flexDirection: 'column',
          width: ['100%', '100%', '100%', STORY_LAYOUT.secondaryWidth],
          alignItems: ['center', 'center', 'center', 'flex-start'],
          gap: [3, 3, 4, 4]
        })}
      >
        <Subhead
          css={theme({
            textAlign: ['center', 'center', 'center', 'left'],
            width: '100%'
          })}
        >
          Chunks for RAG,
          <LineBreak />
          <span css={theme({ color: 'orange7' })}>ready to embed.</span>
        </Subhead>
        <Caption
          forwardedAs='p'
          css={theme({
            textAlign: ['center', 'center', 'center', 'left'],
            maxWidth: layout.normal
          })}
        >
          Add markdown.chunk=true and the response is a list of chunks instead
          of one string. Each chunk carries its token count and the headings it
          sits under.
        </Caption>
        <Box
          forwardedAs='ul'
          role='list'
          css={theme({
            m: 0,
            pl: 0,
            listStyle: 'none',
            maxWidth: layout.normal,
            display: 'flex',
            flexDirection: 'column',
            gap: 2
          })}
        >
          {CHUNK_FACTS.map(fact => (
            <Text
              forwardedAs='li'
              key={fact}
              css={theme({
                color: 'black80',
                textAlign: ['center', 'center', 'center', 'left']
              })}
            >
              {fact}
            </Text>
          ))}
        </Box>
        <ArrowLink href='/docs/api/parameters/markdown/chunk'>
          Read the chunk docs
        </ArrowLink>
      </Flex>
      <Flex
        css={theme({
          width: ['100%', '100%', '85%', STORY_LAYOUT.mainWidth]
        })}
      >
        <ChunkViewer />
      </Flex>
    </Flex>
  </Container>
)
