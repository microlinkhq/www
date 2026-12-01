import React from 'react'

import { Link } from 'components/elements/Link'

export const openSourceFaqItem = ({
  license = 'MIT-licensed on GitHub',
  mqlDescription = 'Microlink Query Language',
  closedSource
}) => ({
  question: 'Is Microlink open source?',
  text: `The core engine components are ${license}: Metascraper (metadata extraction), MQL (${mqlDescription}), and Browserless (headless browser). Read the code, fork it, or run it yourself. ${closedSource}`,
  answer: (
    <>
      <div>
        {`The core engine components are ${license}:`}{' '}
        <Link href='https://github.com/microlinkhq/metascraper'>
          Metascraper
        </Link>{' '}
        (metadata extraction),{' '}
        <Link href='https://github.com/microlinkhq/mql'>MQL</Link>
        {` (${mqlDescription}), and`}{' '}
        <Link href='https://github.com/microlinkhq/browserless'>
          Browserless
        </Link>{' '}
        (headless browser). Read the code, fork it, or run it&nbsp;yourself.
      </div>
      <div>{closedSource}</div>
    </>
  )
})
