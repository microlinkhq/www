import React, { useRef } from 'react'
import styled from 'styled-components'
import { colors, theme } from 'theme'
import Box from 'components/elements/Box'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import NerdStatsOverlay from 'components/patterns/NerdStats/NerdStats'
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

export const Viewport = ({
  imgKey,
  screenshotSrc,
  imgVisible,
  setImgVisible,
  isLoading,
  setIsLoading,
  hasImageRef,
  awaitingSrcRef,
  isSaved,
  showNerdStats,
  nerdStats,
  nerdQuery,
  nerdResponse,
  error,
  setError
}) => {
  const errorModalRef = useRef(null)
  useErrorModalFocus({ error, setError, errorModalRef })

  return (
    <Box
      css={theme({
        position: 'relative',
        aspectRatio: '16/10',
        overflow: 'hidden'
      })}
    >
      <img
        key={imgKey}
        src={screenshotSrc}
        alt='Website screenshot'
        decoding='async'
        loading='eager'
        fetchpriority='high'
        onLoad={() => {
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
        css={[
          theme({
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block'
          }),
          {
            filter: imgVisible ? 'blur(0px)' : 'blur(6px)',
            transition: 'filter 0.5s ease'
          }
        ]}
      />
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
      {showNerdStats && nerdStats && (
        <NerdStatsOverlay
          stats={nerdStats}
          mqlQuery={nerdQuery}
          responseData={nerdResponse}
        />
      )}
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
