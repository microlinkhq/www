import React, { useEffect, useMemo, useRef, useState } from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import { Pane, PaneBody, PaneFooter } from 'components/pages/editor/pane'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { getErrorMeta } from 'helpers/api-error'
import { trackEvent } from 'helpers/gtag'
import {
  MAX_FIT_HEIGHT,
  MEASURE_CONTENT_HEIGHT
} from 'helpers/html-render-page'
import { imageFilename, toRenderOptions } from 'helpers/html-to-image'
import { visuallyHiddenCss } from 'helpers/visually-hidden'

import { DOWNLOAD_EVENT } from '../shared'
import { OutputBar } from './output-bar'
import { useElementSize } from './use-element-size'

const FORMAT_LABELS = { png: 'PNG', jpeg: 'JPG' }
const pixels = new Intl.NumberFormat('en-US')
const PREVIEW_DEBOUNCE_MS = 200
export const PREVIEW_HEIGHT_SOURCE = 'html-to-image-preview-height'

const VIEWPORT_LENGTH = /(-?(?:\d+\.?\d*|\.\d+))[sld]?(vh|vmin|vmax)\b/gi
const STYLE_ATTRIBUTE = /(\sstyle\s*=\s*)("[^"]*"|'[^']*')/gi
const ATTRIBUTE =
  '\\s+[^\\s=>/]+(?:\\s*=\\s*(?:"[^"]*"|\'[^\']*\'|[^\\s"\'><`]+))?'
const elementRegion = name =>
  `(<${name}\\b(?:${ATTRIBUTE})*\\s*/?>)([\\s\\S]*?)(<\\/${name}\\s*>|$)`
const TAG = `(<[a-zA-Z][^\\s>/]*(?:${ATTRIBUTE})*\\s*/?>)`
const PIN_REGION = new RegExp(
  [
    '<!--[\\s\\S]*?(?:-->|$)',
    elementRegion('script'),
    elementRegion('textarea'),
    elementRegion('title'),
    elementRegion('style'),
    '(\\sstyle\\s*=\\s*)("[^"]*"|\'[^\']*\')',
    TAG
  ].join('|'),
  'gi'
)

const viewportUnitInPixels = (unit, { width, height }) => {
  const name = unit.toLowerCase()
  if (name === 'vmin') return Math.min(width, height) / 100
  if (name === 'vmax') return Math.max(width, height) / 100
  return height / 100
}

const pinLengths = (css, viewport) =>
  css.replace(
    VIEWPORT_LENGTH,
    (_, amount, unit) =>
      `${+(Number(amount) * viewportUnitInPixels(unit, viewport)).toFixed(3)}px`
  )

const pinAttributes = (tag, viewport) =>
  tag.replace(
    STYLE_ATTRIBUTE,
    (_, attribute, value) => `${attribute}${pinLengths(value, viewport)}`
  )

const keepText = (open, body, close, viewport) =>
  `${pinAttributes(open, viewport)}${body}${close}`

export const pinViewportHeight = (html, viewport) =>
  html.replace(
    PIN_REGION,
    (
      match,
      scriptOpen,
      scriptBody,
      scriptClose,
      textareaOpen,
      textareaBody,
      textareaClose,
      titleOpen,
      titleBody,
      titleClose,
      styleOpen,
      styleCss,
      styleClose,
      attribute,
      value,
      tag
    ) => {
      if (scriptOpen) {
        return keepText(scriptOpen, scriptBody, scriptClose, viewport)
      }
      if (textareaOpen) {
        return keepText(textareaOpen, textareaBody, textareaClose, viewport)
      }
      if (titleOpen) return keepText(titleOpen, titleBody, titleClose, viewport)
      if (styleOpen) {
        return `${styleOpen}${pinLengths(styleCss, viewport)}${styleClose}`
      }
      if (attribute) return `${attribute}${pinLengths(value, viewport)}`
      if (tag) return pinAttributes(tag, viewport)
      return match
    }
  )

const previewProbeId = text => {
  let hash = 5381
  for (let index = 0; index < text.length; index++) {
    hash = Math.imul(hash, 33) ^ text.charCodeAt(index)
  }
  return hash >>> 0
}

export const probeIdIn = document => {
  const match = String(document ?? '').match(
    new RegExp(`source: '${PREVIEW_HEIGHT_SOURCE}', id: (\\d+)`)
  )
  return match ? Number(match[1]) : null
}

export const withContentHeightProbe = (html, viewport) => {
  const pinned = pinViewportHeight(html, viewport)
  const id = previewProbeId(`${viewport.width}x${viewport.height}:${pinned}`)
  const probe = `<style>html{max-height:${viewport.height}px!important}</style><script>;window.addEventListener('load', () => document.fonts.ready.then(() => parent.postMessage({ source: '${PREVIEW_HEIGHT_SOURCE}', id: ${id}, height: (${MEASURE_CONTENT_HEIGHT})() }, '*')))</script>`
  return /<\/body>/i.test(pinned)
    ? pinned.replace(/<\/body>/i, `${probe}</body>`)
    : `${pinned}${probe}`
}

export const previewFrameHeight = (fullPage, measuredHeight, presetHeight) =>
  fullPage && measuredHeight ? measuredHeight : presetHeight

export const previewFitSize = (fullPage, width, height) => ({
  width,
  height: fullPage ? null : height
})

export const heightForPreview = (measurement, document) =>
  measurement && measurement.document === document ? measurement.height : null

export const measurementFromPreview = (current, posted, document) =>
  posted ? { document, height: posted } : current

export const readPreviewHeight = (event, frameWindow, document) => {
  if (!frameWindow || event.source !== frameWindow) return null
  const data = event.data
  if (!data || data.source !== PREVIEW_HEIGHT_SOURCE) return null
  if (data.id !== probeIdIn(document)) return null
  const height = Number(data.height)
  if (!Number.isFinite(height) || height <= 0) return null
  return Math.min(Math.ceil(height), MAX_FIT_HEIGHT)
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
  const widthScale = bounds.width / width
  const heightScale = bounds.height ? bounds.height / height : widthScale
  return Math.min(1, widthScale, heightScale)
}

export const frameVisibility = scale => (scale > 0 ? 'visible' : 'hidden')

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
  const document = useMemo(
    () =>
      fullPage ? withContentHeightProbe(source, { width, height }) : source,
    [fullPage, source, width, height]
  )
  const [measurement, setMeasurement] = useState(null)
  const measuredHeight = heightForPreview(measurement, document)

  useEffect(() => {
    const onMessage = event => {
      const next = readPreviewHeight(
        event,
        frameRef.current?.contentWindow,
        document
      )
      setMeasurement(current => measurementFromPreview(current, next, document))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [document])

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
        srcDoc={document}
        sandbox='allow-scripts'
        width={width}
        height={frameHeight}
        tabIndex={-1}
        style={{
          border: 0,
          visibility: frameVisibility(scale),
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
  <Button
    as='a'
    href={image.src}
    download={imageFilename(image.format)}
    onClick={() => trackEvent(DOWNLOAD_EVENT, { format: image.format })}
  >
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
