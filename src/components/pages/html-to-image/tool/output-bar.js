import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { PaneBar } from 'components/pages/editor/pane'

import { visuallyHiddenCss } from 'helpers/visually-hidden'
import {
  CUSTOM_SIZE,
  FORMAT_OPTIONS,
  presetFor,
  SCALE_OPTIONS,
  SIZE_PRESETS
} from '../shared'
import { COMPACT_FIELD_HEIGHT, CompactSelect } from './compact-select'

const BarSelect = ({ label, value, options, onChange }) => (
  <CompactSelect
    aria-label={label}
    value={String(value)}
    onChange={event => onChange(event.target.value)}
  >
    {options.map(option => (
      <option key={option.value} value={String(option.value)}>
        {option.label}
      </option>
    ))}
  </CompactSelect>
)

const sizeLabel = ({ width, height }) => `${width} × ${height}`

export const applyScale = (value, changeOption) => {
  changeOption('scale', Number(value))
}

export const applySize = (value, changeSize) => {
  const preset = SIZE_PRESETS.find(item => item.value === value)
  if (!preset) return
  changeSize(preset)
}

const SizeSelect = ({ options, changeSize }) => {
  const preset = presetFor(options)
  return (
    <CompactSelect
      aria-label='Image size'
      value={preset ? preset.value : CUSTOM_SIZE}
      onChange={event => applySize(event.target.value, changeSize)}
    >
      {!preset && (
        <option value={CUSTOM_SIZE} disabled>
          Custom · {sizeLabel(options)}
        </option>
      )}
      {SIZE_PRESETS.map(item => (
        <option key={item.value} value={item.value}>
          {item.label} · {sizeLabel(item)}
        </option>
      ))}
    </CompactSelect>
  )
}

export const OutputBar = ({ options, changeOption, changeSize }) => (
  <PaneBar>
    <Flex
      as='fieldset'
      css={theme({
        alignItems: 'center',
        flexWrap: 'wrap',
        columnGap: 3,
        rowGap: 2,
        py: 2,
        px: 0,
        m: 0,
        border: 0,
        minWidth: 0
      })}
    >
      <Box as='legend' css={visuallyHiddenCss}>
        Image settings
      </Box>
      <SizeSelect options={options} changeSize={changeSize} />
      <Flex
        as='label'
        css={theme({
          alignItems: 'center',
          gap: 1,
          minHeight: COMPACT_FIELD_HEIGHT,
          px: 2,
          borderRadius: 2,
          fontSize: 0,
          fontFamily: 'sans',
          fontWeight: 'bold',
          color: 'black60',
          cursor: 'pointer',
          '&:hover': { color: 'black', bg: 'gray1' }
        })}
      >
        <input
          type='checkbox'
          checked={options.fullPage}
          onChange={event => changeOption('fullPage', event.target.checked)}
        />
        Fit height
      </Flex>
      <BarSelect
        label='Pixel density'
        value={options.scale}
        options={SCALE_OPTIONS}
        onChange={value => applyScale(value, changeOption)}
      />
      <BarSelect
        label='Format'
        value={options.format}
        options={FORMAT_OPTIONS}
        onChange={value => changeOption('format', value)}
      />
    </Flex>
  </PaneBar>
)
