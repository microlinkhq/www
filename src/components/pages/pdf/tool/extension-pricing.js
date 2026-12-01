import React from 'react'

import { Link } from 'components/elements/Link'

import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

export const ExtensionPricing = () => (
  <div>
    It&apos;s free to install and includes {KEYLESS_REQUESTS_PER_DAY}{' '}
    conversions per day. A <Link href='/pdf'>Microlink PDF API</Link>{' '}
    subscription unlocks up to <b>46,000 conversions per month</b>.
  </div>
)
