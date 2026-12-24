import React from 'react'

import { Link } from 'components/elements/Link'
import { KEY_NEEDS_PRO_ENDPOINT } from 'components/patterns/LangLandingPage/key-endpoint'

export const authenticationAnswer = ({ wrapper, sendCall, headerLine }) => (
  <>
    {KEY_NEEDS_PRO_ENDPOINT}
    <div>
      {`The ${wrapper} already builds a request, so add one line before`}{' '}
      <code>{sendCall}</code>: <code>{headerLine}</code>. See the{' '}
      <Link href='/docs/api/basics/authentication'>authentication docs</Link>{' '}
      and <Link href='/pricing'>pricing</Link>.
    </div>
  </>
)
