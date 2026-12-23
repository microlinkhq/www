/* global ResizeObserver */

import { theme } from 'theme'
import React, { useState, useEffect, useRef } from 'react'
import { Camera } from 'lucide-react'
import get from 'dlv'
import Choose from 'components/elements/Choose'
import { useClipboard } from 'components/hook/use-clipboard'
import {
  FadeIn,
  PreviewErrorState,
  PreviewLoadingState,
  PreviewResultState
} from 'components/patterns/Tools/preview-display-states'
import { PreviewEmptyState } from 'components/patterns/Tools/PreviewEmptyState'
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
  const [copied, setCopied] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [wasLoading, setWasLoading] = useState(isLoading)
  const [prevImageUrl, setPrevImageUrl] = useState(null)
  const scrollAreaRef = useRef(null)
  const imageUrl = get(data, 'screenshot.url')

  useEffect(() => {
    if (showNerdStats && scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = 0
    }
  }, [showNerdStats])

  const viewportCardRef = useRef(null)
  const [actualWidth, setActualWidth] = useState(0)

  useEffect(() => {
    if (!viewportCardRef.current) return

    const updateWidth = () => {
      if (viewportCardRef.current) {
        setActualWidth(viewportCardRef.current.offsetWidth - 32)
      }
    }

    updateWidth()

    const resizeObserver = new ResizeObserver(updateWidth)
    resizeObserver.observe(viewportCardRef.current)

    return () => resizeObserver.disconnect()
  }, [])

  const maxWidthScaled = (viewportWidth * 2) / 3
  const maxWidth = maxWidthScaled > actualWidth ? actualWidth : maxWidthScaled

  const fractionLost = (viewportWidth - maxWidth) / viewportWidth
  const maxHeightScaled =
    viewportHeight != null
      ? viewportHeight - viewportHeight * fractionLost
      : maxPreviewHeight
  const maxHeight =
    maxHeightScaled > maxPreviewHeight ? maxPreviewHeight : maxHeightScaled

  const containerHeight = maxHeight + 32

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
          <PreviewLoadingState
            imageUrl={imageUrl}
            isLoading={isLoading}
            loadingText={loadingText}
            maxWidth={maxWidth}
            maxHeight={maxHeight}
            setImagePainted={setImagePainted}
          />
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
            downloaded={downloaded}
            setDownloaded={setDownloaded}
            copied={copied}
            setCopied={setCopied}
            toClipboard={toClipboard}
            onToggleNerdStats={onToggleNerdStats}
          />
          <ClipboardComponent />
        </Choose.When>

        <Choose.Otherwise>
          <FadeIn
            key='empty'
            css={theme({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: ['380px', '380px', '520px'],
              px: 4,
              textAlign: 'center'
            })}
          >
            <PreviewEmptyState
              icon={EmptyIcon}
              text={emptyText}
              subtext={emptySubtext}
            />
          </FadeIn>
        </Choose.Otherwise>
      </Choose>
    </PreviewCanvas>
  )
}
