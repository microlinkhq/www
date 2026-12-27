import React from 'react'
import Meta from 'components/elements/Meta/Meta'
import { ContactToolPage } from 'components/patterns/ContactExtractor/contact-tool-page'
import { EmailsApi } from 'components/pages/email-extractor/api'
import { EmailQuestions } from 'components/pages/email-extractor/faq'
import { HowItWorks } from 'components/pages/email-extractor/how-it-works'
import { EMAIL_TOOL } from 'components/pages/email-extractor/shared'
import { STRUCTURED_DATA } from 'components/pages/email-extractor/structured-data'

export const Head = () => (
  <Meta
    title='Email Extractor: Get Emails from Any Website or Text'
    description='Extract every email address from a website or a block of text for free. Paste a link or your text, then copy the list or download a CSV. No login.'
    noSuffix
    structured={STRUCTURED_DATA}
  />
)

const EmailExtractorTool = () => (
  <ContactToolPage
    tool={EMAIL_TOOL}
    HowItWorks={HowItWorks}
    Api={EmailsApi}
    Questions={EmailQuestions}
  />
)

export default EmailExtractorTool
