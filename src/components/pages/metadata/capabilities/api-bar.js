import React from 'react'
import { theme } from 'theme'
import { ApiUrlBar } from 'components/patterns/ApiUrlBar'
import { FIRST_URL } from '../shared'

const SEPARATED_FROM_PREVIEW = { borderTop: 1, borderColor: 'black05' }

export const ApiBar = ({ currentUrl }) => {
  const targetUrl = currentUrl || FIRST_URL

  return (
    <ApiUrlBar
      url={`https://api.microlink.io?meta&palette&url=${targetUrl}`}
      className='meta-api-bar'
      barStyle={SEPARATED_FROM_PREVIEW}
    >
      https://api.microlink.io?
      <strong css={theme({ color: 'black' })}>palette&url={targetUrl}</strong>
    </ApiUrlBar>
  )
}
