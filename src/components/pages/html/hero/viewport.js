import React, { memo, useMemo, useRef } from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Code } from 'components/elements/CodeEditor/CodeEditor'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { BrowserDetails } from 'components/patterns/BrowserToolbar/BrowserDetails'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { htmlSourceView, shownLabel, sizeLabel } from './html-source'

const VIEWPORT_HEIGHT = ['440px', '480px', '520px', '560px']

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

export const Viewport = ({
  result,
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

  return (
    <Box css={theme({ position: 'relative', zIndex: 1, bg: 'white' })}>
      <Box
        aria-busy={isLoading}
        css={theme({
          height: VIEWPORT_HEIGHT,
          overflowY: 'auto',
          opacity: isLoading ? 0.4 : 1,
          transition: 'opacity 200ms ease',
          textAlign: 'left'
        })}
      >
        {result.html
          ? (
            <Source html={result.html} bytes={result.bytes} />
            )
          : (
            <Notice>{isLoading ? '' : EMPTY_NOTICE}</Notice>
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
