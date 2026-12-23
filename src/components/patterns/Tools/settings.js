import { colors, theme } from 'theme'
import React from 'react'
import { CircleQuestionMark } from 'lucide-react'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'

import Tooltip from 'components/patterns/Tooltip/Tooltip'

import { CheckboxLabel, SectionLabel } from 'components/patterns/Tools/layout'

export const SCREENSHOT_SETTINGS = [
  {
    name: 'adblock',
    label: 'Block ads and banners',
    hint: 'Removes all the ads and cookie banners before the rendering'
  },
  {
    name: 'cache',
    label: 'Use cache',
    hint: 'Uses the cached screenshot if available, otherwise generates a new one'
  }
]

export const CheckboxField = ({
  label,
  hint,
  fontSize = 1,
  labelColor = 'black80',
  children
}) => (
  <CheckboxLabel>
    {children}
    <Text css={theme({ pl: 2, fontSize, color: labelColor })}>{label}</Text>
    {hint && (
      <Tooltip content={<Tooltip.Content>{hint}</Tooltip.Content>}>
        <CircleQuestionMark
          size={16}
          color={colors.black60}
          style={{ marginLeft: '6px', marginTop: '5px' }}
        />
      </Tooltip>
    )}
  </CheckboxLabel>
)

export const SettingCheckbox = ({ name, label, hint, options, setOptions }) => (
  <CheckboxField label={label} hint={hint}>
    <input
      type='checkbox'
      checked={options[name]}
      onChange={e =>
        setOptions(prev => ({ ...prev, [name]: e.target.checked }))}
    />
  </CheckboxField>
)

export const SettingsSection = ({
  title,
  settings,
  options,
  setOptions,
  children
}) => (
  <Box css={theme({ pb: 3 })}>
    <SectionLabel>{title}</SectionLabel>
    {settings.map(setting => (
      <SettingCheckbox
        key={setting.name}
        {...setting}
        options={options}
        setOptions={setOptions}
      />
    ))}
    {children}
  </Box>
)
