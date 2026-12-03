import { theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'

import { PreviewCanvas } from 'components/pages/screenshot'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { imageFilename, toRenderOptions } from 'helpers/html-to-image'
import { visuallyHiddenCss } from 'helpers/visually-hidden'

import { useElementWidth } from './use-element-width'

const FORMAT_LABELS = { png: 'PNG', jpeg: 'JPG', webp: 'WebP' }

export const describeImage = ({ width, height, format }) =>
  [
    height ? `${width} × ${height} px` : `${width} px wide`,
    FORMAT_LABELS[format]
  ]
    .filter(Boolean)
    .join(' · ')

const LivePreview = ({ html, options, isLoading }) => {
  const [ref, containerWidth] = useElementWidth()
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
          srcDoc={html}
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
      <Text
        css={theme({
          pt: 3,
          fontSize: 1,
          color: 'black60',
          textAlign: 'center'
        })}
      >
        {isLoading
          ? 'Rendering in a real browser…'
          : 'Live preview. Generate to render it in Chrome.'}
      </Text>
    </Box>
  )
}

const RenderedImage = ({ image }) => (
  <Flex css={theme({ flexDirection: 'column', alignItems: 'center', gap: 3 })}>
    <Box
      as='img'
      src={image.src}
      alt='Image rendered from your HTML'
      css={theme({
        display: 'block',
        maxWidth: '100%',
        height: 'auto',
        borderRadius: 2,
        boxShadow: 1
      })}
    />
    <Text
      css={theme({
        fontSize: 1,
        color: 'black60',
        fontVariantNumeric: 'tabular-nums'
      })}
    >
      {describeImage(image)}
    </Text>
    <Button as='a' href={image.src} download={imageFilename(image.format)}>
      Download {FORMAT_LABELS[image.format]}
    </Button>
  </Flex>
)

export const Preview = ({
  html,
  options,
  image,
  error,
  isLoading,
  onRetry
}) => (
  <PreviewCanvas css={theme({ p: [3, 3, 4, 4] })}>
    <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
      {image ? `Image ready: ${describeImage(image)}` : ''}
    </Box>
    {error && (
      <Box css={theme({ pb: 4 })}>
        <ToolError error={error} onRetry={onRetry} source='html-to-image' />
      </Box>
    )}
    {image
      ? (
        <RenderedImage image={image} />
        )
      : (
        <LivePreview html={html} options={options} isLoading={isLoading} />
        )}
  </PreviewCanvas>
)
