import React, { useRef } from 'react'
import styled from 'styled-components'
import { colors, theme } from 'theme'
import Box from 'components/elements/Box'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { BrowserDetails } from 'components/patterns/BrowserToolbar/BrowserDetails'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { clearLoadingForAwaitedAsset } from 'components/hook/clear-loading-for-awaited-asset'
import { SavedLabel } from 'components/patterns/SavedLabel'
import { rotate, dash } from 'components/keyframes'

const ScreenshotOverlay = styled('div')`
  ${theme({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  })};
  background: ${({ $dim }) => ($dim ? colors.black60 : 'transparent')};
  pointer-events: none;
`

const Spinner = styled('svg')`
  animation: ${rotate} 1.4s linear infinite;
`

const SpinnerCircle = styled('circle')`
  animation: ${dash} 1.4s ease-in-out infinite;
  stroke: ${colors.white90};
  stroke-linecap: round;
`

const VIEWPORT_IMAGE = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block'
}

const FULL_PAGE_IMAGE = {
  width: '100%',
  height: 'auto',
  display: 'block'
}

const ScreenshotImage = styled('img')`
  ${({ $fullPage }) => theme($fullPage ? FULL_PAGE_IMAGE : VIEWPORT_IMAGE)}
  filter: ${({ $visible }) => ($visible ? 'blur(0px)' : 'blur(6px)')};
  transition: filter 0.5s ease;
`

const ImageScroller = styled('div')`
  ${({ $fullPage }) =>
    theme({
      position: 'absolute',
      inset: 0,
      overflowX: 'hidden',
      overflowY: $fullPage ? 'auto' : 'hidden',
      overscrollBehavior: 'contain'
    })}

  &:focus-visible {
    outline-offset: -2px;
  }
`

export const Viewport = ({
  imgKey,
  screenshotSrc,
  imgVisible,
  setImgVisible,
  isLoading,
  setIsLoading,
  hasImageRef,
  isFullPage,
  awaitingSrcRef,
  isSaved,
  details,
  nerdStats,
  snippets,
  prompt,
  nerdResponse,
  error,
  setError
}) => {
  const errorModalRef = useRef(null)
  const scrollerRef = useRef(null)
  useErrorModalFocus({ error, setError, errorModalRef })

  return (
    <Box
      css={theme({
        position: 'relative',
        aspectRatio: '16/10',
        overflow: 'hidden'
      })}
    >
      <ImageScroller
        ref={scrollerRef}
        $fullPage={isFullPage}
        {...(isFullPage && {
          role: 'region',
          'aria-label': 'Full page screenshot',
          tabIndex: 0
        })}
      >
        <ScreenshotImage
          key={imgKey}
          $fullPage={isFullPage}
          $visible={imgVisible}
          src={screenshotSrc}
          alt='Website screenshot'
          decoding='async'
          loading='eager'
          fetchpriority='high'
          onLoad={() => {
            scrollerRef.current.scrollTop = 0
            hasImageRef.current = true
            setImgVisible(true)
            clearLoadingForAwaitedAsset(
              awaitingSrcRef,
              screenshotSrc,
              setIsLoading
            )
          }}
          onError={() =>
            clearLoadingForAwaitedAsset(
              awaitingSrcRef,
              screenshotSrc,
              setIsLoading
            )}
        />
      </ImageScroller>
      {isSaved && <SavedLabel />}
      {isLoading && (
        <ScreenshotOverlay
          $dim={hasImageRef.current}
          aria-label='Loading screenshot'
          role='status'
        >
          <Spinner
            width='36'
            height='36'
            viewBox='0 0 50 50'
            aria-hidden='true'
          >
            <SpinnerCircle cx='25' cy='25' r='20' fill='none' strokeWidth='4' />
          </Spinner>
        </ScreenshotOverlay>
      )}
      <BrowserDetails
        {...details}
        headers={nerdStats}
        snippets={snippets}
        prompt={prompt}
        response={nerdResponse}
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
