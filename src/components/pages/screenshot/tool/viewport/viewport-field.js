import { theme } from 'theme'
import React from 'react'
import { Link2 } from 'lucide-react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import Select from 'components/elements/Select/Select'
import Text from 'components/elements/Text'

import { OptionLabel } from 'components/patterns/Tools/layout'

import {
  ASPECT_RATIO_OPTIONS,
  getHeightFromWidth,
  getWidthFromHeight,
  parseAspectRatio
} from './aspect-ratio'

export const ViewportField = ({
  options,
  setOptions,
  viewportError,
  setViewportError,
  handleAspectRatioChange
}) => (
  <Box css={theme({ pb: '12px' })}>
    <OptionLabel as='span'>Viewport</OptionLabel>
    <Flex css={theme({ alignItems: 'stretch', pt: 2 })}>
      <Box css={{ flex: 1 }}>
        <Input
          label='Width'
          id='ws-width'
          type='number'
          inputMode='numeric'
          example='1920'
          value={options.customWidth}
          onChange={e => {
            const nextWidth = Number(e.target.value)
            setOptions(prev => ({
              ...prev,
              customWidth: e.target.value,
              customHeight:
                nextWidth > 0
                  ? getHeightFromWidth(
                    nextWidth,
                    parseAspectRatio(prev.aspectRatio)
                  )
                  : prev.customHeight,
              device: 'custom'
            }))
            if (viewportError) setViewportError('')
          }}
          labelCss={{ pr: 1 }}
          css={theme({ width: '100%', fontSize: 1 })}
        />
      </Box>
      <Flex
        css={theme({
          px: '6px',
          color: 'black20',
          alignItems: 'center'
        })}
      >
        <Link2 size={14} />
      </Flex>
      <Box css={{ flex: 1 }}>
        <Input
          label='Height'
          id='ws-height'
          type='number'
          inputMode='numeric'
          example='1080'
          disabled={options.fullPage}
          value={options.customHeight}
          onChange={e => {
            const nextHeight = Number(e.target.value)
            setOptions(prev => ({
              ...prev,
              customHeight: e.target.value,
              customWidth:
                nextHeight > 0
                  ? getWidthFromHeight(
                    nextHeight,
                    parseAspectRatio(prev.aspectRatio)
                  )
                  : prev.customWidth,
              device: 'custom'
            }))
            if (viewportError) setViewportError('')
          }}
          labelCss={{ pr: 1 }}
          css={theme({ width: '100%', fontSize: 1 })}
        />
      </Box>
      <Box css={theme({ pl: 2, width: ['92px', '98px'] })}>
        <Select
          id='ws-aspect-ratio'
          aria-label='Viewport aspect ratio'
          value={options.aspectRatio}
          onChange={e => handleAspectRatioChange(e.target.value)}
          css={theme({
            width: '100%',
            height: '100%',
            fontSize: 1,
            bg: 'white'
          })}
        >
          {ASPECT_RATIO_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </Box>
    </Flex>
    {viewportError && (
      <Text
        role='alert'
        css={theme({ color: 'fullscreen', fontSize: 0, pt: 1 })}
      >
        {viewportError}
      </Text>
    )}
  </Box>
)
