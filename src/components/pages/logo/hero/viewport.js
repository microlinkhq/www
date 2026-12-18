import React, { useRef } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { BrowserDetails } from 'components/patterns/BrowserToolbar/BrowserDetails'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { useClipboard } from 'components/hook/use-clipboard'
import { CopyProvider, copiedToast } from 'components/pages/design-md/copy'
import { EmptySlot } from 'components/pages/design-md/shared'
import { LogoResult } from './logo-result'

const VIEWPORT_HEIGHT = ['440px', '480px', '520px', '560px']

const NO_LOGO_NOTICE = 'No logo was found for this URL.'

export const Viewport = ({
  result,
  withPalette,
  isLoading,
  details,
  nerdStats,
  snippets,
  prompt,
  error,
  setError
}) => {
  const errorModalRef = useRef(null)
  const [ClipboardComponent, toClipboard] = useClipboard()
  useErrorModalFocus({ error, setError, errorModalRef })

  return (
    <Box css={theme({ position: 'relative', zIndex: 1, bg: 'white' })}>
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
        <CopyProvider value={copiedToast(toClipboard)}>
          {result.logo
            ? (
              <LogoResult logo={result.logo} withPalette={withPalette} />
              )
            : (
              <EmptySlot css={theme({ height: '100%' })}>
                {NO_LOGO_NOTICE}
              </EmptySlot>
              )}
        </CopyProvider>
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
      <ClipboardComponent />
    </Box>
  )
}
