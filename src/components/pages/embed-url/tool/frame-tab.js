import React, { useId } from 'react'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { SHADOW_OPTIONS } from 'helpers/link-card'

import {
  ColorField,
  FIELD_INPUT_CSS,
  FormLabel,
  FormRow,
  HEX_FIELD_SHELL,
  HEX_INPUT_CSS,
  PIXELS_FIELD_SHELL,
  RangeInput,
  SectionHeader,
  SelectField
} from './editor-fields'

const presetOptions = values =>
  values.map(value => ({ value, label: String(value) }))

const BORDER_PRESETS = presetOptions([0, 1, 2, 4])

const RADIUS_PRESETS = presetOptions([0, 4, 8, 16, 24])

export const FrameTab = ({ config, set, setHoverTarget }) => {
  const captionId = useId()
  const hover = target => ({
    onMouseEnter: () => setHoverTarget(target),
    onMouseLeave: () => setHoverTarget(null)
  })

  return (
    <Box>
      <SectionHeader>Frame</SectionHeader>
      <Box>
        <FormRow css={{ alignItems: 'flex-start' }} {...hover('frame')}>
          <FormLabel id={`${captionId}-border`} css={{ paddingTop: 6 }}>
            Border
          </FormLabel>
          <Flex
            css={{
              flexDirection: 'column',
              alignItems: 'stretch',
              gap: 6,
              minWidth: 200
            }}
          >
            <Flex css={{ alignItems: 'center', gap: 8 }}>
              <RangeInput
                min='0'
                max='10'
                step='1'
                value={config.border}
                onChange={e =>
                  set('border', Math.max(0, Number(e.target.value) || 0))}
                aria-label='Border width'
              />
              <Input
                label='Pixels'
                aria-describedby={`${captionId}-border`}
                type='number'
                inputMode='numeric'
                min='0'
                max='10'
                value={config.border}
                onChange={e =>
                  set('border', Math.max(0, Number(e.target.value) || 0))}
                css={FIELD_INPUT_CSS}
                labelCss={PIXELS_FIELD_SHELL}
              />
            </Flex>
            <SegmentedControl
              wrap
              name='Border presets, pixels'
              options={BORDER_PRESETS}
              value={config.border}
              onChange={v => set('border', v)}
            />
          </Flex>
        </FormRow>
        <FormRow css={{ alignItems: 'flex-start' }} {...hover('frame')}>
          <FormLabel id={`${captionId}-radius`} css={{ paddingTop: 6 }}>
            Radius
          </FormLabel>
          <Flex
            css={{
              flexDirection: 'column',
              alignItems: 'stretch',
              gap: 6,
              minWidth: 200
            }}
          >
            <Flex css={{ alignItems: 'center', gap: 8 }}>
              <RangeInput
                min='0'
                max='32'
                step='1'
                value={config.radius}
                onChange={e =>
                  set('radius', Math.max(0, Number(e.target.value) || 0))}
                aria-label='Border radius'
              />
              <Input
                label='Pixels'
                aria-describedby={`${captionId}-radius`}
                type='number'
                inputMode='numeric'
                min='0'
                max='40'
                value={config.radius}
                onChange={e =>
                  set('radius', Math.max(0, Number(e.target.value) || 0))}
                css={FIELD_INPUT_CSS}
                labelCss={PIXELS_FIELD_SHELL}
              />
            </Flex>
            <SegmentedControl
              wrap
              name='Radius presets, pixels'
              options={RADIUS_PRESETS}
              value={config.radius}
              onChange={v => set('radius', v)}
            />
          </Flex>
        </FormRow>
        <FormRow {...hover('frame')}>
          <FormLabel>Shadow</FormLabel>
          <SelectField
            value={config.shadow}
            onChange={e => set('shadow', e.target.value)}
          >
            {SHADOW_OPTIONS.map(o => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </SelectField>
        </FormRow>
        <FormRow {...hover('frame')}>
          <FormLabel id={`${captionId}-color`}>Color</FormLabel>
          <Flex css={{ gap: 8, alignItems: 'center' }}>
            <ColorField
              value={config.shadowColor}
              onChange={e => set('shadowColor', e.target.value)}
            />
            <Input
              label='Hex'
              aria-describedby={`${captionId}-color`}
              spellCheck={false}
              value={config.shadowColor}
              onChange={e => set('shadowColor', e.target.value)}
              css={HEX_INPUT_CSS}
              labelCss={HEX_FIELD_SHELL}
            />
          </Flex>
        </FormRow>
      </Box>
    </Box>
  )
}
