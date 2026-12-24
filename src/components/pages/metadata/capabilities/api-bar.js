import React from 'react'
import { theme } from 'theme'
import { ApiUrlBar } from 'components/patterns/ApiUrlBar'
import { FIRST_URL } from '../shared'

const API_ENDPOINT = 'https://api.microlink.io?'

const SEPARATED_FROM_PREVIEW = { borderTop: 1, borderColor: 'black05' }

export const ApiBar = ({ currentUrl }) => {
  const query = `palette&url=${encodeURIComponent(currentUrl || FIRST_URL)}`

  return (
    <ApiUrlBar
      url={`${API_ENDPOINT}${query}`}
      className='meta-api-bar'
      barStyle={SEPARATED_FROM_PREVIEW}
    >
      {API_ENDPOINT}
      <strong css={theme({ color: 'black' })}>{query}</strong>
    </ApiUrlBar>
  )
}
