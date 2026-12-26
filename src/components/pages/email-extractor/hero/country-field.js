import React, { useEffect, useId, useState } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Select from 'components/elements/Select/Select'
import Text from 'components/elements/Text'
import { MAX_COUNTRIES, countryOptions } from 'helpers/email-extractor'

const labelOf = index =>
  index === 0 ? 'Phone country' : `Phone country ${index + 1}`

const placeholderOf = index =>
  index === 0 ? 'Phone country…' : 'Add a country…'

const replaceAt = (countries, index, code) => {
  const next = [...countries]
  next[index] = code
  return next.filter(Boolean)
}

export const CountryField = ({ countries, onChange }) => {
  const [options, setOptions] = useState([])
  const hintId = useId()

  useEffect(() => setOptions(countryOptions()), [])

  const slots = [...countries, ''].slice(0, MAX_COUNTRIES)

  return (
    <Box
      css={theme({ mt: 3, mx: 'auto', px: [3, 0], maxWidth: '640px' })}
      role='group'
      aria-label='Countries for phone numbers'
      aria-describedby={hintId}
    >
      <Flex css={theme({ gap: 2, flexWrap: 'wrap', justifyContent: 'center' })}>
        {slots.map((country, index) => (
          <Select
            key={index}
            aria-label={labelOf(index)}
            value={country}
            onChange={event =>
              onChange(replaceAt(countries, index, event.target.value))}
            css={theme({ width: ['100%', '220px'], fontSize: 2 })}
          >
            <option value=''>{placeholderOf(index)}</option>
            {options.map(({ code, name }) => (
              <option
                key={code}
                value={code}
                disabled={code !== country && countries.includes(code)}
              >
                {name}
              </option>
            ))}
          </Select>
        ))}
      </Flex>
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
        Choose a country to also find local numbers, like{' '}
        <Box as='span' css={theme({ whiteSpace: 'nowrap' })}>
          (617) 253-1000
        </Box>
        . When a number fits more than one, the first country wins.
      </Text>
    </Box>
  )
}
