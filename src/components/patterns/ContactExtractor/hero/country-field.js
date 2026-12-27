import React, { useId } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { CountryPicker } from 'components/elements/CountryPicker/CountryPicker'
import { URL_FIELD_WIDTH } from 'components/elements/Input/Input'
import Text from 'components/elements/Text'
import { MAX_COUNTRIES } from 'helpers/contacts'

export const CountryField = ({ countries, onChange }) => {
  const hintId = useId()

  return (
    <Box css={theme({ mt: 3, mx: 'auto', px: [3, 0], maxWidth: '640px' })}>
      <Box css={theme({ mx: 'auto', maxWidth: ['100%', URL_FIELD_WIDTH] })}>
        <CountryPicker
          label='Phone country'
          max={MAX_COUNTRIES}
          value={countries}
          onChange={onChange}
          aria-describedby={hintId}
        />
      </Box>
      <Text
        as='p'
        id={hintId}
        css={theme({
          pt: 2,
          fontSize: 0,
          color: 'black60',
          textAlign: 'center',
          textWrap: 'balance'
        })}
      >
        Without a country, only numbers written with + are found. Choose one to
        also find local numbers, like{' '}
        <Box as='span' css={theme({ whiteSpace: 'nowrap' })}>
          (617) 253-1000
        </Box>
        . When a number fits more than one, the first country wins.
      </Text>
    </Box>
  )
}
