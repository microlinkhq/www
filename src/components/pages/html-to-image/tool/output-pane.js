import React, { useEffect, useState } from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import { Pane, PaneBody, PaneFooter } from 'components/pages/editor/pane'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { getErrorMeta } from 'helpers/api-error'
import { imageFilename, toRenderOptions } from 'helpers/html-to-image'
import { visuallyHiddenCss } from 'helpers/visually-hidden'

import { OutputBar } from './output-bar'
import { useElementWidth } from './use-element-width'

const FORMAT_LABELS = { png: 'PNG', jpeg: 'JPG', webp: 'WebP' }
const pixels = new Intl.NumberFormat('en-US')
const PREVIEW_DEBOUNCE_MS = 200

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

const useDebounced = (value, delay) => {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

const LivePreview = ({ html, options, isLoading }) => {
  const [ref, containerWidth] = useElementWidth()
  const source = useDebounced(html, PREVIEW_DEBOUNCE_MS)
  const { width, height } = toRenderOptions(options)
  const scale = containerWidth ? Math.min(1, containerWidth / width) : 0

  return (
    <Box ref={ref} css={theme({ width: '100%' })} aria-busy={isLoading}>
      <Box
        css={theme({
          position: 'relative',
          overflow: 'hidden',
          mx: 'auto',
          bg: 'white',
          borderRadius: 2,
          boxShadow: 1,
          opacity: isLoading ? 0.5 : 1
        })}
        style={{ maxWidth: width, aspectRatio: `${width} / ${height}` }}
      >
        <iframe
          title='Live preview of your HTML'
          srcDoc={source}
          sandbox='allow-scripts'
          width={width}
          height={height}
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
    </Box>
  )
}

const RenderedImage = ({ image }) => (
  <Box
    as='img'
    src={image.src}
    alt='Image rendered from your HTML'
    css={theme({
      display: 'block',
      mx: 'auto',
      maxWidth: '100%',
      height: 'auto',
      borderRadius: 2,
      boxShadow: 1
    })}
  />
)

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
  onRetry
}) => (
  <Pane>
    <OutputBar options={options} changeOption={changeOption} />
    <PaneBody>
      <Box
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
          {error && (
            <Box css={theme({ pb: 4 })}>
              <ToolError
                error={error}
                onRetry={onRetry}
                source='html-to-image'
              />
            </Box>
          )}
          {image
            ? (
              <RenderedImage image={image} />
              )
            : (
              <LivePreview html={html} options={options} isLoading={isLoading} />
              )}
        </Flex>
      </Box>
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
