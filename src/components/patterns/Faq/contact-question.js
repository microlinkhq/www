import React from 'react'

import { Link } from 'components/elements/Link'

export const CONTACT_QUESTION = {
  question: 'Other questions?',
  answer: (
    <>
      <div>
        We are always available at{' '}
        <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link>.
      </div>
    </>
  )
}
