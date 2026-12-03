import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { PaneBar } from 'components/pages/editor/pane'

import { SIZE_LIMITS } from 'helpers/html-to-image'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { FORMAT_OPTIONS, SCALE_OPTIONS } from '../shared'
import {
  COMPACT_FIELD_HEIGHT,
  CompactSelect,
  quietControl
} from './compact-select'

const SIZE_FIELD_WIDTH = '72px'

const SizeField = ({ name, label, value, disabled, onChange }) => (
  <Box
    as='input'
    type='number'
    inputMode='numeric'
    name={name}
    aria-label={label}
    min={SIZE_LIMITS.min}
    max={SIZE_LIMITS.max}
    value={value}
    disabled={disabled}
    onChange={event => onChange(name, event.target.value)}
    css={theme({
      ...quietControl,
      width: SIZE_FIELD_WIDTH,
      px: 2,
      color: 'black',
      bg: 'gray1',
      fontVariantNumeric: 'tabular-nums',
      '&:disabled': { color: 'black40', bg: 'gray0' }
    })}
  />
)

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

export const OutputBar = ({ options, changeOption }) => (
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
      <Flex css={theme({ alignItems: 'center', gap: 1 })}>
        <SizeField
          name='width'
          label='Width in pixels'
          value={options.width}
          onChange={changeOption}
        />
        <Text
          as='span'
          aria-hidden
          css={theme({ color: 'black40', fontSize: 0 })}
        >
          ×
        </Text>
        <SizeField
          name='height'
          label='Height in pixels'
          value={options.height}
          disabled={options.fullPage}
          onChange={changeOption}
        />
      </Flex>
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
        onChange={value => changeOption('scale', Number(value))}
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
