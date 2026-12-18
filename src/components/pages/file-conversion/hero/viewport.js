import React, { useRef } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { BrowserDetails } from 'components/patterns/BrowserToolbar/BrowserDetails'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { VIEWPORT_HEIGHT } from 'components/patterns/BrowserHero/viewport'
import { ResultView } from './result-view'

const surfaceOf = format => (format === 'pdf' ? 'gray0' : 'white')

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
        aria-label={`Converted ${result.format} of ${result.url}`}
        role='region'
        css={theme({
          height: VIEWPORT_HEIGHT,
          overflowY: 'auto',
          pb: '72px',
          bg: surfaceOf(result.format),
          opacity: isLoading ? 0.4 : 1,
          transition: 'opacity 200ms ease',
          textAlign: 'left'
        })}
      >
        <ResultView result={result} />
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
