import React from 'react'
import { Link } from 'components/elements/Link'
import { ToolApi } from 'components/patterns/Tools/ToolApi'
import { contactsQuery } from 'helpers/email-extractor'
import { EXAMPLES } from './shared'

const EXAMPLE_REQUEST = { pageUrl: EXAMPLES[0].url, countries: ['US'] }

export const ContactsApi = ({ request }) => {
  const { pageUrl, countries } = request ?? EXAMPLE_REQUEST

  return (
    <ToolApi
      key={`${pageUrl} ${countries}`}
      title='Email extractor API'
      height={300}
      caption={
        <>
          A link takes one call to the{' '}
          <Link href='/features/scraping'>web scraping API</Link>. Two rules
          read the page, and the answer has both lists as JSON.
        </>
      }
      mqlCode={{ url: pageUrl, ...contactsQuery(countries) }}
      docsHref='/docs/api/parameters/data#phone-numbers'
    />
  )
}
