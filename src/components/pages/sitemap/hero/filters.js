import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import { CheckboxField } from 'components/patterns/Tools/settings'

const FORM_ID = 'sitemap-filters'
const PATH_FIELD_WIDTH = '280px'

export const Filters = ({ filters, onChange, onSubmit }) => (
  <Flex
    as='form'
    id={FORM_ID}
    aria-label='Filters'
    onSubmit={onSubmit}
    css={theme({
      mt: 2,
      gap: [2, 3],
      flexDirection: ['column', 'row'],
      justifyContent: 'center',
      alignItems: ['stretch', 'center']
    })}
  >
    <Box css={theme({ width: ['100%', PATH_FIELD_WIDTH] })}>
      <Input
        id='sitemap-include'
        name='include'
        label='Path (optional)'
        example='/blog/*'
        value={filters.include}
        onChange={event => onChange({ include: event.target.value })}
        autoCapitalize='none'
        autoComplete='off'
        autoCorrect='off'
        spellCheck={false}
        css={theme({ fontSize: 2, width: '100%' })}
      />
    </Box>
    <CheckboxField label='Include subdomains'>
      <input
        type='checkbox'
        name='subdomains'
        checked={filters.subdomains}
        onChange={event => onChange({ subdomains: event.target.checked })}
      />
    </CheckboxField>
  </Flex>
)
