import React, { useState } from 'react'
import { Camera } from 'lucide-react'
import get from 'dlv'
import Choose from 'components/elements/Choose'
import { useClipboard } from 'components/hook/use-clipboard'
import {
  PreviewEmptyScreen,
  PreviewErrorState,
  PreviewResultState
} from 'components/patterns/Tools/preview-display-states'
import { usePreviewSize } from 'components/patterns/Tools/use-preview-size'
import { ToolLoadingState } from 'components/patterns/Tools/ToolLoadingState'
import { PreviewCanvas } from 'components/patterns/Tools/layout'

export const PreviewDisplay = ({
  data,
  isLoading,
  error,
  onRetry,
  url,
  viewportWidth,
  viewportHeight,
  nerdStats,
  mqlQuery,
  responseData,
  showNerdStats,
  onToggleNerdStats,
  maxPreviewHeight = 750,
  loadingText = 'Capturing screenshot',
  emptyIcon: EmptyIcon = Camera,
  emptyText = 'Enter a URL and click Generate',
  emptySubtext = 'Your screenshot will appear here',
  trackingVariant = 'standard',
  signupSource = 'website-screenshot'
}) => {
  const [ClipboardComponent, toClipboard] = useClipboard()
  const [isPreviewTooBig, setIsPreviewTooBig] = useState(false)
  const [imagePainted, setImagePainted] = useState(false)
  const [wasLoading, setWasLoading] = useState(isLoading)
  const [prevImageUrl, setPrevImageUrl] = useState(null)
  const imageUrl = get(data, 'screenshot.url')

  const {
    viewportCardRef,
    scrollAreaRef,
    maxWidth,
    maxHeight,
    containerHeight
  } = usePreviewSize({
    viewportWidth,
    viewportHeight,
    maxPreviewHeight,
    showNerdStats
  })

  const showSkeleton = isLoading || (!!imageUrl && !imagePainted)

  if (isLoading !== wasLoading) {
    setWasLoading(isLoading)
    if (isLoading) {
      setIsPreviewTooBig(false)
      setImagePainted(false)
    }
  }

  if (imageUrl && imageUrl !== prevImageUrl) {
    setPrevImageUrl(imageUrl)
    setImagePainted(false)
  }

  return (
    <PreviewCanvas ref={viewportCardRef}>
      <Choose>
        <Choose.When condition={showSkeleton}>
          <ToolLoadingState
            label={isLoading ? loadingText : 'Loading image'}
            maxWidth={maxWidth}
            maxHeight={maxHeight}
          >
            {imageUrl && !isLoading && (
              <img
                src={imageUrl}
                alt=''
                aria-hidden
                onLoad={() => setImagePainted(true)}
                style={{
                  position: 'absolute',
                  opacity: 0,
                  pointerEvents: 'none',
                  width: 0,
                  height: 0
                }}
              />
            )}
          </ToolLoadingState>
        </Choose.When>

        <Choose.When condition={!!error}>
          <PreviewErrorState
            error={error}
            onRetry={onRetry}
            signupSource={signupSource}
          />
        </Choose.When>

        <Choose.When condition={!!imageUrl && imagePainted}>
          <PreviewResultState
            scrollAreaRef={scrollAreaRef}
            showNerdStats={showNerdStats}
            nerdStats={nerdStats}
            mqlQuery={mqlQuery}
            responseData={responseData}
            isPreviewTooBig={isPreviewTooBig}
            setIsPreviewTooBig={setIsPreviewTooBig}
            maxWidth={maxWidth}
            containerHeight={containerHeight}
            url={url}
            imageUrl={imageUrl}
            trackingVariant={trackingVariant}
            toClipboard={toClipboard}
            onToggleNerdStats={onToggleNerdStats}
          />
          <ClipboardComponent />
        </Choose.When>

        <Choose.Otherwise>
          <PreviewEmptyScreen
            icon={EmptyIcon}
            text={emptyText}
            subtext={emptySubtext}
          />
        </Choose.Otherwise>
      </Choose>
    </PreviewCanvas>
  )
}
