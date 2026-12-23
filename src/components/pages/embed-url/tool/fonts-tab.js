import React from 'react'
import Box from 'components/elements/Box'
import Input from 'components/elements/Input/Input'
import { FONT_FAMILY_OPTIONS, FONT_WEIGHT_OPTIONS } from 'helpers/link-card'

import {
  FIELD_INPUT_CSS,
  FieldStack,
  FormLabel,
  FormRow,
  SectionHeader,
  SelectField
} from './editor-fields'

const FONT_SIZE_FIELDS = [
  { key: 'headlineSize', label: 'Headline', target: 'headline' },
  { key: 'descriptionSize', label: 'Description', target: 'description' },
  { key: 'metaSize', label: 'Website', target: 'meta' }
]

export const FontsTab = ({ config, set, setHoverTarget }) => {
  const hover = target => ({
    onMouseEnter: () => setHoverTarget(target),
    onMouseLeave: () => setHoverTarget(null)
  })

  return (
    <Box>
      <SectionHeader>Typography</SectionHeader>
      <FormRow {...hover('frame')}>
        <FormLabel>Base font</FormLabel>
        <SelectField
          value={config.fontBase}
          onChange={e => set('fontBase', e.target.value)}
        >
          {FONT_FAMILY_OPTIONS.map(o => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </SelectField>
      </FormRow>
      <FormRow {...hover('frame')}>
        <FormLabel>Weight</FormLabel>
        <SelectField
          value={config.fontWeight}
          onChange={e => set('fontWeight', e.target.value)}
        >
          {FONT_WEIGHT_OPTIONS.map(o => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </SelectField>
      </FormRow>
      <FieldStack {...hover('frame')}>
        <Input
          label='Line height'
          type='number'
          inputMode='decimal'
          step='0.1'
          min='1'
          max='3'
          value={config.lineHeight}
          onChange={e =>
            set('lineHeight', Math.max(1, Number(e.target.value) || 1))}
          css={FIELD_INPUT_CSS}
        />
      </FieldStack>

      <SectionHeader>Sizes (px)</SectionHeader>
      {FONT_SIZE_FIELDS.map(({ key, label, target }) => (
        <FieldStack key={key} {...hover(target)}>
          <Input
            label={label}
            type='number'
            inputMode='numeric'
            min='8'
            max='48'
            value={config[key]}
            onChange={e => set(key, Math.max(8, Number(e.target.value) || 8))}
            css={FIELD_INPUT_CSS}
          />
        </FieldStack>
      ))}
    </Box>
  )
}
