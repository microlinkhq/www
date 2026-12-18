import React, { useRef } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { BrowserDetails } from 'components/patterns/BrowserToolbar/BrowserDetails'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { useClipboard } from 'components/hook/use-clipboard'
import { CopyProvider, copiedToast } from 'components/pages/design-md/copy'
import { MediaCard, MediaHeading } from './media-card'
import { mediaFiles } from './media-files'

const VIEWPORT_HEIGHT = ['440px', '480px', '520px', '560px']

const NO_KIND_NOTICE = 'Turn on video or audio to find a file.'
const NO_MEDIA_NOTICE = 'No playable video or audio on this page.'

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

const MediaResult = ({ result, kinds, isLoading }) => {
  if (kinds.length === 0) return <Notice>{NO_KIND_NOTICE}</Notice>
  const files = mediaFiles(result, kinds)
  if (files.length === 0) {
    return isLoading ? null : <Notice>{NO_MEDIA_NOTICE}</Notice>
  }
  return (
    <>
      <MediaHeading result={result} />
      <Flex css={theme({ flexDirection: 'column', gap: 4 })}>
        {files.map(entry => (
          <MediaCard key={entry.file.url} entry={entry} result={result} />
        ))}
      </Flex>
    </>
  )
}

export const Viewport = ({
  result,
  kinds,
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
          <MediaResult result={result} kinds={kinds} isLoading={isLoading} />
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
