import React from 'react'

import { Link } from 'components/elements/Link'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

export const API_KEY_FAQ_ITEM = {
  question: 'Do I need an API key?',
  answer: (
    <>
      <div>
        Yes, and it is <Link href='/free'>free</Link>: sign up and you get{' '}
        {FREE_PLAN_REQUESTS_PER_DAY}
        &nbsp;requests per day with proxy, headers, ttl and Search included, no
        credit card.
      </div>
      <div>
        The key includes <Link href='/search'>Search</Link>,{' '}
        <Link href='/features/proxy'>proxy</Link>,{' '}
        <Link href='/features/headers'>custom headers</Link>, and{' '}
        <Link href='/features/ttl'>configurable TTL</Link>. A{' '}
        <Link href='/pricing'>paid plan</Link> adds volume.
      </div>
    </>
  )
}
