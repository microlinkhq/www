import React from 'react'
import { Link } from 'components/elements/Link'
import { ContactsApi } from 'components/patterns/ContactExtractor/api'
import { emailsQuery } from 'helpers/contacts'
import { EMAIL_TOOL } from './shared'

const EXAMPLE = { pageUrl: EMAIL_TOOL.examples[0].url, countries: [] }

export const EmailsApi = ({ request }) => (
  <ContactsApi
    title='Email extractor API'
    height={220}
    caption={
      <>
        Get the same list from your code. One call to the{' '}
        <Link href='/scraping'>web scraping API</Link>, with one rule of type
        email, returns every address of a page as JSON.
      </>
    }
    docsHref='/docs/sdk/methods/emails'
    docsLabel='Read about the emails method'
    request={request}
    example={EXAMPLE}
    toQuery={emailsQuery}
  />
)
