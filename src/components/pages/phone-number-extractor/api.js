import React from 'react'
import { Link } from 'components/elements/Link'
import { ContactsApi } from 'components/patterns/ContactExtractor/api'
import { phonesQuery } from 'helpers/contacts'

const EXAMPLE = {
  pageUrl: 'https://www.eff.org/about/contact',
  countries: ['US']
}

export const PhonesApi = ({ request }) => (
  <ContactsApi
    title='Phone number extractor API'
    height={260}
    caption={
      <>
        Send a link and the countries you expect to the{' '}
        <Link href='/scraping'>web scraping API</Link>. The phone rule checks
        each number against them and answers in international format.
      </>
    }
    docsHref='/docs/api/parameters/data#phone-numbers'
    docsLabel='Read about the phone rule'
    request={request}
    example={EXAMPLE}
    toQuery={phonesQuery}
  />
)
