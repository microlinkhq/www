import React from 'react'

import { Link } from 'components/elements/Link'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

import { KEY_NEEDS_PRO_ENDPOINT } from './key-endpoint'

export const FREE_KEY_LABEL = 'Get your free API key'

export const FREE_KEY_OFFER = `Sign up for a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day with proxy, headers and ttl, no credit card.`

export const FREE_KEY_BADGES = [
  'Free API key',
  `${FREE_PLAN_REQUESTS_PER_DAY} requests/day`,
  'No credit card'
]

export const freeKeyAnswer = activity => (
  <div>
    {`Yes, and it is free: sign up for an API key and start ${activity} with `}
    {FREE_PLAN_REQUESTS_PER_DAY}
    {'\u00a0requests per day, proxy, headers and ttl, no credit card.'}
  </div>
)

export const freeKeyQuestion = activity => ({
  question: 'Is there a free tier or do I need an API key?',
  answer: (
    <>
      {freeKeyAnswer(activity)}
      {KEY_NEEDS_PRO_ENDPOINT}
      <div>
        {
          'When you need more volume, pick a paid plan: same key, bigger quota. See '
        }
        <Link href='/pricing'>pricing</Link> for the limits.
      </div>
    </>
  )
})
