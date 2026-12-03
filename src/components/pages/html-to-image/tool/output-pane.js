import React, { useEffect, useRef, useState } from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import { Pane, PaneBody, PaneFooter } from 'components/pages/editor/pane'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { getErrorMeta } from 'helpers/api-error'
import { imageFilename, toRenderOptions } from 'helpers/html-to-image'
import { visuallyHiddenCss } from 'helpers/visually-hidden'

import { OutputBar } from './output-bar'
import { useElementSize } from './use-element-size'

const FORMAT_LABELS = { png: 'PNG', jpeg: 'JPG', webp: 'WebP' }
const pixels = new Intl.NumberFormat('en-US')
const PREVIEW_DEBOUNCE_MS = 200
const MAX_PREVIEW_HEIGHT = 20000
export const PREVIEW_HEIGHT_SOURCE = 'html-to-image-preview-height'

export const withContentHeightProbe = html => {
  const probe = `<script>;(() => { const height = () => { const clipBottom = node => { let limit = Infinity; let parent = node.parentElement; while (parent) { const style = getComputedStyle(parent); if (/hidden|scroll|auto|clip/.test(style.overflow + ' ' + style.overflowY)) { limit = Math.min(limit, parent.getBoundingClientRect().bottom + window.scrollY) } parent = parent.parentElement } return limit }; const nodes = [document.body, ...document.body.querySelectorAll('*')].filter(node => node.tagName !== 'SCRIPT'); const bottom = nodes.reduce((tallest, node) => { const rect = node.getBoundingClientRect(); const margin = parseFloat(getComputedStyle(node).marginBottom) || 0; return Math.max(tallest, Math.min(rect.bottom + window.scrollY + margin, clipBottom(node))) }, 0); parent.postMessage({ source: '${PREVIEW_HEIGHT_SOURCE}', height: Math.ceil(bottom) }, '*') }; height(); requestAnimationFrame(height); window.addEventListener('load', height); if (window.ResizeObserver) new ResizeObserver(height).observe(document.documentElement) })()</script>`
  return /<\/body>/i.test(html)
    ? html.replace(/<\/body>/i, `${probe}</body>`)
    : `${html}${probe}`
}

export const previewFrameHeight = (fullPage, measuredHeight, presetHeight) =>
  fullPage && measuredHeight ? measuredHeight : presetHeight

export const previewFitSize = (fullPage, width, height) => ({
  width,
  height: fullPage ? null : height
})

export const listenForPreviewHeight = fullPage => Boolean(fullPage)

export const heightForPreview = (measurement, source, fullPage) =>
  measurement &&
  measurement.source === source &&
  measurement.fullPage === fullPage
    ? measurement.height
    : null

export const readPreviewHeight = (event, frameWindow) => {
  if (!frameWindow || event.source !== frameWindow) return null
  const data = event.data
  if (!data || data.source !== PREVIEW_HEIGHT_SOURCE) return null
  const height = Number(data.height)
  if (!Number.isFinite(height) || height <= 0) return null
  return Math.min(Math.ceil(height), MAX_PREVIEW_HEIGHT)
}

export const describeImage = ({ width, height, format }) =>
  [
    height
      ? `${pixels.format(width)} × ${pixels.format(height)} px`
      : `${pixels.format(width)} px wide`,
    FORMAT_LABELS[format]
  ]
    .filter(Boolean)
    .join(' · ')

export const statusMessage = ({ image, error, isLoading }) => {
  if (isLoading) return 'Rendering in a real browser…'
  if (error) return getErrorMeta(error.code).title
  if (image) return `Image ready: ${describeImage(image)}`
  return ''
}

export const fitScale = ({ width, height }, bounds) => {
  if (!bounds.width) return 0
  const widthScale = bounds.width / width
  const heightScale =
    height && bounds.height ? bounds.height / height : widthScale
  return Math.min(1, widthScale, heightScale)
}

const useDebounced = (value, delay) => {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

const LivePreview = ({ html, options, bounds, isLoading }) => {
  const source = useDebounced(html, PREVIEW_DEBOUNCE_MS)
  const frameRef = useRef(null)
  const { width, height, fullPage } = toRenderOptions(options)
  const [measurement, setMeasurement] = useState(null)
  const measuredHeight = heightForPreview(measurement, source, fullPage)

  useEffect(() => {
    if (!listenForPreviewHeight(fullPage)) return undefined
    const onMessage = event => {
      const next = readPreviewHeight(event, frameRef.current?.contentWindow)
      if (next) setMeasurement({ source, fullPage, height: next })
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [fullPage, source])

  const frameHeight = previewFrameHeight(fullPage, measuredHeight, height)
  const scale = fitScale(previewFitSize(fullPage, width, height), bounds)

  return (
    <Box
      aria-busy={isLoading}
      css={theme({
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
        mx: 'auto',
        bg: 'white',
        borderRadius: 2,
        boxShadow: 1,
        opacity: isLoading ? 0.5 : 1
      })}
      style={{ width: width * scale, height: frameHeight * scale }}
    >
      <iframe
        ref={frameRef}
        title='Live preview of your HTML'
        srcDoc={fullPage ? withContentHeightProbe(source) : source}
        sandbox='allow-scripts'
        width={width}
        height={frameHeight}
        tabIndex={-1}
        style={{
          border: 0,
          visibility: scale > 0 ? 'visible' : 'hidden',
          transform: `scale(${scale})`,
          transformOrigin: '0 0',
          pointerEvents: 'none'
        }}
      />
    </Box>
  )
}

const RenderedImage = ({ image, bounds }) => {
  const scale = fitScale(image, bounds)
  return (
    <Box
      as='img'
      src={image.src}
      alt='Image rendered from your HTML'
      css={theme({
        display: 'block',
        flexShrink: 0,
        mx: 'auto',
        borderRadius: 2,
        boxShadow: 1
      })}
      style={{ width: image.width * scale, height: 'auto' }}
    />
  )
}

const DownloadLink = ({ image }) => (
  <Button as='a' href={image.src} download={imageFilename(image.format)}>
    Download {FORMAT_LABELS[image.format]}
  </Button>
)

const footerText = ({ image, isLoading }) => {
  if (isLoading) return 'Rendering in a real browser…'
  if (image) return describeImage(image)
  return 'Live preview. Generate to render it in Chrome.'
}

export const OutputPane = ({
  html,
  options,
  image,
  error,
  isLoading,
  changeOption,
  changeSize,
  dismissError,
  onRetry
}) => {
  const [stageRef, bounds] = useElementSize()
  const errorModalRef = useRef(null)
  useErrorModalFocus({ error, setError: dismissError, errorModalRef })

  return (
    <Pane>
      <OutputBar
        options={options}
        changeOption={changeOption}
        changeSize={changeSize}
      />
      <PaneBody>
        <Box
          ref={stageRef}
          css={theme({
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            bg: 'gray0',
            p: [3, 3, 4, 4]
          })}
        >
          <Flex
            css={theme({
              flexDirection: 'column',
              justifyContent: 'center',
              minHeight: '100%'
            })}
          >
            <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
              {statusMessage({ image, error, isLoading })}
            </Box>
            {image
              ? (
                <RenderedImage image={image} bounds={bounds} />
                )
              : (
                <LivePreview
                  html={html}
                  options={options}
                  bounds={bounds}
                  isLoading={isLoading}
                />
                )}
          </Flex>
        </Box>
        {error && (
          <ErrorModal
            error={error}
            setError={dismissError}
            errorModalRef={errorModalRef}
            onRetry={onRetry}
            source='html-to-image'
          />
        )}
      </PaneBody>
      <PaneFooter>
        <Text
          as='span'
          css={theme({
            fontSize: 0,
            color: 'black60',
            fontVariantNumeric: 'tabular-nums'
          })}
        >
          {footerText({ image, isLoading })}
        </Text>
        {image && (
          <Flex css={theme({ flexShrink: 0, py: 2 })}>
            <DownloadLink image={image} />
          </Flex>
        )}
      </PaneFooter>
    </Pane>
  )
}
