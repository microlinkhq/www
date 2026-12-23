import { theme } from 'theme'
import React from 'react'

import Input from 'components/elements/Input/Input'
import Text from 'components/elements/Text'

import { PanelSection } from 'components/patterns/Tools/layout'

export const UrlField = ({
  id,
  example,
  value,
  urlError,
  onChange,
  onKeyDown
}) => (
  <PanelSection>
    <Input
      label='Website URL'
      id={id}
      autoFocus
      type='url'
      inputMode='url'
      autoComplete='url'
      example={example}
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      css={theme({ width: '100%', fontSize: '18px' })}
      aria-describedby={urlError ? `${id}-error` : undefined}
      aria-invalid={!!urlError}
    />
    {urlError && (
      <Text
        id={`${id}-error`}
        role='alert'
        css={theme({ color: 'fullscreen', fontSize: 0, pt: 1 })}
      >
        {urlError}
      </Text>
    )}
  </PanelSection>
)
