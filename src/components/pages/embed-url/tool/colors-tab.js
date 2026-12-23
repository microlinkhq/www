import { theme } from 'theme'
import React, { useId } from 'react'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { COLOR_FIELDS, THEME_OPTIONS } from 'helpers/link-card'

import {
  ColorField,
  FormLabel,
  FormRow,
  HEX_FIELD_SHELL,
  HEX_INPUT_CSS,
  SectionHeader
} from './editor-fields'

export const THEME_SEGMENTS = THEME_OPTIONS.map(({ id, label }) => ({
  value: id,
  label
}))

const COLOR_TARGET_MAP = {
  headline: 'headline',
  description: 'description',
  meta: 'meta',
  website: 'hostname',
  background: 'frame',
  border: 'frame'
}

export const ColorsTab = ({ config, set, setHoverTarget }) => {
  const captionId = useId()
  const themeKey = config.theme === 'dark' ? 'darkColors' : 'lightColors'
  const hover = target => ({
    onMouseEnter: () => setHoverTarget(target),
    onMouseLeave: () => setHoverTarget(null)
  })
  return (
    <Box>
      <SectionHeader>Theme</SectionHeader>
      <Flex css={theme({ width: '100%', pb: 3, pt: 1 })} {...hover('frame')}>
        <Box css={theme({ width: '100%' })}>
          <SegmentedControl
            name='Theme'
            options={THEME_SEGMENTS}
            value={config.theme}
            onChange={id => set('theme', id)}
          />
        </Box>
      </Flex>

      <SectionHeader>
        {config.theme === 'dark' ? 'Dark theme colors' : 'Light theme colors'}
      </SectionHeader>
      {COLOR_FIELDS.map(({ id, label }) => (
        <FormRow key={id} {...hover(COLOR_TARGET_MAP[id])}>
          <FormLabel id={`${captionId}-${id}`}>{label}</FormLabel>
          <Flex css={{ gap: 8, alignItems: 'center' }}>
            <ColorField
              value={config[themeKey][id]}
              onChange={e => set(`${themeKey}.${id}`, e.target.value)}
            />
            <Input
              label='Hex'
              aria-describedby={`${captionId}-${id}`}
              spellCheck={false}
              value={config[themeKey][id]}
              onChange={e => set(`${themeKey}.${id}`, e.target.value)}
              css={HEX_INPUT_CSS}
              labelCss={HEX_FIELD_SHELL}
            />
          </Flex>
        </FormRow>
      ))}
    </Box>
  )
}
