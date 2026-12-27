import React, { useState } from 'react'
import { Story } from 'story'
import { theme } from 'theme'
import Box from '../Box'
import { CountryPicker } from './CountryPicker'

const code = `
import { CountryPicker } from 'components/elements/CountryPicker/CountryPicker'

export default () => {
  const [countries, setCountries] = useState([])
  return (
    <CountryPicker
      label='Phone country'
      max={5}
      value={countries}
      onChange={setCountries}
    />
  )
}`

const Example = ({ initial = [] }) => {
  const [countries, setCountries] = useState(initial)
  return (
    <Box css={theme({ width: '100%', maxWidth: '400px', mx: 'auto' })}>
      <CountryPicker
        label='Phone country'
        value={countries}
        onChange={setCountries}
      />
    </Box>
  )
}

export default { title: 'Elements/CountryPicker' }

export const Empty = () => (
  <Story name='CountryPicker' code={code}>
    <Example />
  </Story>
)

export const Chosen = () => (
  <Story name='CountryPicker with countries' code={code}>
    <Example initial={['US', 'GB', 'VC']} />
  </Story>
)

export const Full = () => (
  <Story name='CountryPicker at its limit' code={code}>
    <Example initial={['US', 'GB', 'ES', 'FR', 'DE']} />
  </Story>
)
