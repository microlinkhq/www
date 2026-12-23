import { theme } from 'theme'
import React from 'react'
import { Link2 } from 'lucide-react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import Text from 'components/elements/Text'

import { OptionLabel } from 'components/patterns/Tools/layout'

export const ViewportField = ({
  options,
  setOptions,
  viewportError,
  setViewportError
}) => (
  <Box css={theme({ pb: '12px' })}>
    <OptionLabel as='span'>Viewport</OptionLabel>
    <Flex css={theme({ alignItems: 'center', pt: 2 })}>
      <Box css={{ flex: 1 }}>
        <Input
          label='Width'
          id='ws-width'
          type='number'
          inputMode='numeric'
          example='1920'
          value={options.customWidth}
          onChange={e => {
            setOptions(prev => ({
              ...prev,
              customWidth: e.target.value,
              device: 'custom'
            }))
            if (viewportError) setViewportError('')
          }}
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
            setOptions(prev => ({
              ...prev,
              customHeight: e.target.value,
              device: 'custom'
            }))
            if (viewportError) setViewportError('')
          }}
          css={theme({ width: '100%', fontSize: 1 })}
        />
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
