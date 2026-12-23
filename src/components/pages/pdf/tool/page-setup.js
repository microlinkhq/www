import { colors, theme } from 'theme'
import React from 'react'
import { CircleQuestionMark } from 'lucide-react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import Select from 'components/elements/Select/Select'

import Tooltip from 'components/patterns/Tooltip/Tooltip'

import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { OptionLabel } from 'components/patterns/Tools/layout'

const FORMAT_OPTIONS = [
  { value: 'A4', label: 'A4 (210 × 297 mm)' },
  { value: 'Letter', label: 'Letter (8.5 × 11 in)' },
  { value: 'Legal', label: 'Legal (8.5 × 14 in)' },
  { value: 'Tabloid', label: 'Tabloid (11 × 17 in)' },
  { value: 'A0', label: 'A0 (841 × 1189 mm)' },
  { value: 'A1', label: 'A1 (594 × 841 mm)' },
  { value: 'A2', label: 'A2 (420 × 594 mm)' },
  { value: 'A3', label: 'A3 (297 × 420 mm)' },
  { value: 'A5', label: 'A5 (148 × 210 mm)' },
  { value: 'A6', label: 'A6 (105 × 148 mm)' }
]

const ORIENTATION_OPTIONS = [
  { value: 'portrait', label: 'Portrait' },
  { value: 'landscape', label: 'Landscape' }
]

const MEDIA_TYPE_OPTIONS = [
  { value: 'screen', label: 'Screen View' },
  { value: 'print', label: 'Print Version' }
]

export const PageSetup = ({ options, setOptions }) => (
  <>
    <Box css={theme({ pb: '12px' })}>
      <OptionLabel as='span'>Paper Format</OptionLabel>
      <Select
        id='pdf-format'
        aria-label='Paper format'
        value={options.format}
        onChange={e =>
          setOptions(prev => ({ ...prev, format: e.target.value }))}
        css={theme({ width: '100%', fontSize: 1, bg: 'white' })}
      >
        {FORMAT_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
    </Box>

    <Box>
      <OptionLabel as='span'>Orientation</OptionLabel>
      <SegmentedControl
        name='Orientation'
        options={ORIENTATION_OPTIONS}
        value={options.landscape ? 'landscape' : 'portrait'}
        onChange={val =>
          setOptions(prev => ({
            ...prev,
            landscape: val === 'landscape'
          }))}
      />
    </Box>

    <Box css={theme({ mt: 3 })}>
      <Box css={{ display: 'flex', alignItems: 'center' }}>
        <OptionLabel as='span' css={{ marginBottom: 0 }}>
          PDF Appearance
        </OptionLabel>
        <Tooltip
          content={
            <Tooltip.Content>
              <b>Screen View</b> is a perfect visual match of your current
              digital display. <b>Print Version</b> is optimized for paper,
              hiding non-essential web elements.
            </Tooltip.Content>
          }
        >
          <CircleQuestionMark
            size={16}
            color={colors.black60}
            style={{ marginLeft: '6px' }}
          />
        </Tooltip>
      </Box>
      <SegmentedControl
        name='PDF Appearance'
        options={MEDIA_TYPE_OPTIONS}
        value={options.mediaType}
        onChange={val => setOptions(prev => ({ ...prev, mediaType: val }))}
      />
    </Box>

    <Box css={theme({ mt: 3 })}>
      <Box css={{ display: 'flex', alignItems: 'center' }}>
        <OptionLabel as='span' css={{ marginBottom: 0 }}>
          Zoom scale
        </OptionLabel>
        <Tooltip
          content={
            <Tooltip.Content>
              If the text in the PDF appears too small or too large, adjust this
              value to scale the page content up or down.
            </Tooltip.Content>
          }
        >
          <CircleQuestionMark
            size={16}
            color={colors.black60}
            style={{ marginLeft: '6px' }}
          />
        </Tooltip>
      </Box>
      <Flex css={theme({ alignItems: 'center', gap: 2, pt: 2 })}>
        <input
          id='pdf-scale-range'
          type='range'
          min='0.1'
          max='2'
          step='0.1'
          value={options.scale || '0.6'}
          onChange={e =>
            setOptions(prev => ({ ...prev, scale: e.target.value }))}
          aria-label='PDF zoom scale'
          style={{ flex: 1, accentColor: colors.link }}
        />
        <Input
          label='Scale'
          id='pdf-scale'
          type='number'
          inputMode='decimal'
          step='0.1'
          min='0.1'
          max='2'
          value={options.scale}
          onChange={e =>
            setOptions(prev => ({ ...prev, scale: e.target.value }))}
          labelCss={{ width: '96px', flexShrink: 0 }}
          css={theme({ width: '100%', fontSize: 1 })}
        />
      </Flex>
    </Box>
  </>
)
