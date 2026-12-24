import React from 'react'

import { Link } from 'components/elements/Link'

import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { DEFAULT_PLAN, ENTRY_VOLUME } from 'helpers/pro-plans'

export const ExtensionPricing = () => (
  <div>
    It&apos;s free to install and includes {KEYLESS_REQUESTS_PER_DAY}{' '}
    conversions per day. The {DEFAULT_PLAN.name} plan of the{' '}
    <Link href='/pdf'>Microlink PDF API</Link> unlocks{' '}
    <b>{ENTRY_VOLUME} conversions per month</b>, and bigger plans unlock more.
  </div>
)
