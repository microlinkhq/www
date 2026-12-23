import React from 'react'

import { Link } from 'components/elements/Link'

export const freshnessQuestion = subject => ({
  question: `How fresh is the ${subject}?`,
  answer: (
    <>
      <div>
        Responses are cached at the edge with a sane default TTL, and you
        control freshness per request. See the{' '}
        <Link href='/docs/api/getting-started/overview'>API overview</Link> for
        cache parameters.
      </div>
    </>
  )
})
