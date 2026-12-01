import React from 'react'

import { Link } from 'components/elements/Link'

export const authenticationAnswer = ({ wrapper, sendCall, headerLine }) => (
  <>
    <div>
      Two things change together: send your key as the <code>x-api-key</code>{' '}
      header, and point the request at <code>pro.microlink.io</code> instead of{' '}
      <code>api.microlink.io</code>. Sending the header to the free endpoint
      returns an <code>EPRO</code> error.
    </div>
    <div>
      {`The ${wrapper} already builds a request, so add one line before`}{' '}
      <code>{sendCall}</code>: <code>{headerLine}</code>. See the{' '}
      <Link href='/docs/api/basics/authentication'>authentication docs</Link>{' '}
      and <Link href='/pricing'>pricing</Link>.
    </div>
  </>
)
