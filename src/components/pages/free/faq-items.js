import React from 'react'

import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'

export const FAQ_ITEMS = [
  {
    question: 'Are these APIs really free?',
    answer: (
      <>
        <div>
          Yes. A free key gives you {FREE_PLAN_REQUESTS_PER_DAY}
          &nbsp;requests a day across every API on this page, with no credit
          card and no end date.
        </div>
        <div>
          The {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests are shared by all the
          APIs. They are not a separate allowance for each one.
        </div>
      </>
    )
  },
  {
    question: 'What counts as a request?',
    answer: (
      <div>
        One API call is one request, whatever it returns. A response served from{' '}
        <Link href='/features/ttl'>cache</Link> is free and doesn’t count.
      </div>
    )
  },
  {
    question: 'What happens when I reach the limit?',
    answer: (
      <div>
        The API answers with a 429 status until the quota resets the next day.
        You are never charged. See{' '}
        <Link href='/docs/api/basics/rate-limit'>rate limits</Link> for the
        headers that tell you what is left.
      </div>
    )
  },
  {
    question: 'What do paid plans add?',
    answer: (
      <div>
        Volume, and the prompt parameter. The free key also runs up to{' '}
        {FREE_PLAN_CONCURRENT_REQUESTS} requests at a time and has tighter{' '}
        <Link href='/function'>Function</Link> limits. Paid plans raise both.
        Compare them on the <Link href='/pricing'>pricing page</Link>.
      </div>
    )
  },
  {
    question: 'Can I call the APIs without a key?',
    answer: (
      <div>
        Most of them, for {KEYLESS_REQUESTS_PER_DAY}&nbsp;requests a day.{' '}
        <Link href='/search'>Search</Link> and{' '}
        <Link href='/function'>Function</Link> need a key, and the free one
        works. For one page at a time, the{' '}
        <Link href='/free-tools'>free tools</Link> need no code.
      </div>
    )
  },
  {
    question: 'How does my agent use them?',
    answer: (
      <div>
        Paste the setup prompt at the top of this page into Claude Code, Codex,
        Cursor or any other agent. It connects the{' '}
        <Link href='/integrations'>Microlink MCP server</Link>, and you sign in
        once with your free account.
      </div>
    )
  },
  {
    question: 'What’s the catch?',
    answer: (
      <div>
        The allowance is small. It is there to try every API and see real
        results before you pay. We make money when you need more volume.
      </div>
    )
  }
]
