import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import { CONVERSION_TOGGLES, FORMATS } from './conversion-options'

export const ConversionControls = ({ format, onFormat, options, onToggle }) => (
  <Flex
    css={theme({
      flexDirection: ['column', 'column', 'column', 'row'],
      flexWrap: 'wrap',
      alignItems: ['center', 'center', 'center', 'flex-end'],
      columnGap: 4
    })}
  >
    <Box css={theme({ pt: 3, width: ['100%', '360px', '360px', 'auto'] })}>
      <SegmentedControl
        name='Output format'
        options={FORMATS}
        value={format}
        onChange={onFormat}
      />
    </Box>
    <OptionToggles
      label='Conversion options'
      toggles={CONVERSION_TOGGLES}
      values={{ ...options, format }}
      onToggle={onToggle}
    />
  </Flex>
)
