import React, { useRef } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { BrowserDetails } from 'components/patterns/BrowserToolbar/BrowserDetails'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { useClipboard } from 'components/hook/use-clipboard'
import { BrandSections } from 'components/pages/design-md/brand-sections'
import { copiedToast } from 'components/pages/design-md/copy'
import { brandNameOf } from 'helpers/design-md-tokens'

const VIEWPORT_HEIGHT = ['440px', '480px', '520px', '560px']

const NO_GROUP_NOTICE = 'Turn on at least one group to read the design.'
const UNREAD_NOTICE = 'Reload to read the selected groups.'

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

export const Viewport = ({
  result,
  groups,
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
  const readGroups = groups.filter(group => result.groups.includes(group))
  const notice =
    (groups.length === 0 && NO_GROUP_NOTICE) ||
    (readGroups.length === 0 && !isLoading && UNREAD_NOTICE)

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
        {notice
          ? (
            <Notice>{notice}</Notice>
            )
          : (
            <BrandSections
              brand={result.brand}
              name={brandNameOf(result.url)}
              groups={readGroups}
              onCopy={copiedToast(toClipboard)}
            />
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
      <ClipboardComponent />
    </Box>
  )
}
