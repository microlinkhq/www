import React from 'react'

import { Link } from 'components/elements/Link'

import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { ENTRY_VOLUME } from 'helpers/pro-plans'

export const ExtensionPricing = () => (
  <div>
    It&apos;s free to install and includes {KEYLESS_REQUESTS_PER_DAY}{' '}
    conversions per day. A <Link href='/pdf'>Microlink PDF API</Link>{' '}
    subscription unlocks up to <b>{ENTRY_VOLUME} conversions per month</b>.
  </div>
)
