import React from 'react'

export const KEY_NEEDS_PRO_ENDPOINT = (
  <div>
    Two things change together: send your key as the <code>x-api-key</code>{' '}
    header, and point the request at <code>pro.microlink.io</code> instead of{' '}
    <code>api.microlink.io</code>. Sending the header to the free endpoint
    returns an <code>EPRO</code> error.
  </div>
)

export const SDK_SWITCHES_ENDPOINT = (
  <div>
    Pass <code>apiKey</code> to <code>createClient()</code>. The SDK sends it as
    the <code>x-api-key</code> header and switches the request to{' '}
    <code>pro.microlink.io</code> for you, so there is no endpoint to change by
    hand.
  </div>
)
