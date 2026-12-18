import React, { useRef } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { BrowserDetails } from 'components/patterns/BrowserToolbar/BrowserDetails'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'

const VIEWPORT_HEIGHT = ['440px', '480px', '520px', '560px']

export const PADDED_SCROLL = {
  px: [3, 3, 4, 4],
  pt: [3, 3, 4, 4],
  pb: '72px'
}

export const Notice = ({ children }) => (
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

export const HeroViewport = ({
  children,
  header,
  footer,
  scrollStyle,
  label,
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
      {header}
      <Box
        role='region'
        aria-label={label}
        aria-busy={isLoading}
        tabIndex={0}
        css={theme({
          height: VIEWPORT_HEIGHT,
          overflowY: 'auto',
          opacity: isLoading ? 0.4 : 1,
          transition: 'opacity 200ms ease',
          textAlign: 'left',
          outlineOffset: '-2px',
          ...scrollStyle
        })}
      >
        {children}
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
      {footer}
    </Box>
  )
}
