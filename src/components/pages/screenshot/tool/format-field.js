import React from 'react'

import Box from 'components/elements/Box'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { FORMAT_OPTIONS } from 'components/pages/screenshot/tool/format-options'
import { OptionLabel, PanelSection } from 'components/patterns/Tools/layout'

export const FormatField = ({ options, setOptions }) => (
  <PanelSection>
    <Box>
      <OptionLabel as='span'>Format</OptionLabel>
      <SegmentedControl
        name='Format'
        options={FORMAT_OPTIONS}
        value={options.type}
        onChange={val => setOptions(prev => ({ ...prev, type: val }))}
      />
    </Box>
  </PanelSection>
)
