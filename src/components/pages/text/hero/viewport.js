import React, { useRef } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { BrowserDetails } from 'components/patterns/BrowserToolbar/BrowserDetails'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { splitParagraphs, statsLabel } from './text-body'

const VIEWPORT_HEIGHT = ['440px', '480px', '520px', '560px']
const READING_WIDTH = '68ch'

const EMPTY_NOTICE = 'No readable text matched on this page.'

const Notice = ({ children }) => (
  <Flex
    css={theme({
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      px: 4
    })}
  >
    <Text css={theme({ color: 'black60' })}>{children}</Text>
  </Flex>
)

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

export const Viewport = ({
  content,
  stats,
  isLoading,
  details,
  nerdStats,
  snippets,
  prompt,
  error,
  setError
}) => {
  const errorModalRef = useRef(null)
  useErrorModalFocus({ error, setError, errorModalRef })
  const isEmpty = stats.items === 0

  return (
    <Box css={theme({ position: 'relative', zIndex: 1, bg: 'white' })}>
      <StatsLine stats={stats} />
      <Box
        aria-busy={isLoading}
        css={theme({
          height: VIEWPORT_HEIGHT,
          overflowY: 'auto',
          px: [3, 3, 4, 4],
          pt: [3, 3, 4, 4],
          pb: '72px',
          opacity: isLoading ? 0.4 : 1,
          transition: 'opacity 200ms ease',
          textAlign: 'left'
        })}
      >
        {isEmpty
          ? (
            <Notice>{EMPTY_NOTICE}</Notice>
            )
          : (
            <ReadableText content={content} />
            )}
      </Box>
      <BrowserDetails
        {...details}
        headers={nerdStats?.stats}
        snippets={snippets}
        prompt={prompt}
        response={nerdStats?.response}
      />
      {error && (
        <ErrorModal
          error={error}
          setError={setError}
          errorModalRef={errorModalRef}
        />
      )}
    </Box>
  )
}
