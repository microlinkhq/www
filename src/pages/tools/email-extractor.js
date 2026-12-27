import React, { useState } from 'react'
import { theme, layout } from 'theme'
import Layout from 'components/patterns/Layout'
import Meta from 'components/elements/Meta/Meta'
import { Hero } from 'components/pages/email-extractor/hero'
import { HowItWorks } from 'components/pages/email-extractor/how-it-works'
import { ContactsApi } from 'components/pages/email-extractor/api'
import { ContactsFaq } from 'components/pages/email-extractor/faq'
import { STRUCTURED_DATA } from 'components/pages/email-extractor/structured-data'

export const Head = () => (
  <Meta
    title='Email Extractor: Free Email and Phone Number Extractor'
    description='Extract emails and phone numbers from any website or text for free. Paste a link or your text, then copy the lists or download a CSV. No login.'
    noSuffix
    structured={STRUCTURED_DATA}
  />
)

const EmailExtractorTool = () => {
  const [lastPage, setLastPage] = useState(null)

  return (
    <Layout
      css={theme({
        maxWidth: layout.large,
        width: '100%',
        minWidth: 0,
        mx: 'auto'
      })}
    >
      <Hero onPageResult={setLastPage} />
      <HowItWorks />
      <ContactsApi request={lastPage} />
      <ContactsFaq css={theme({ pt: 0, px: 0, maxWidth: layout.small })} />
    </Layout>
  )
}

export default EmailExtractorTool
