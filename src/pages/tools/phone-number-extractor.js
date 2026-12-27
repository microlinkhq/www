import React from 'react'
import Meta from 'components/elements/Meta/Meta'
import { ContactToolPage } from 'components/patterns/ContactExtractor/contact-tool-page'
import { PhonesApi } from 'components/pages/phone-number-extractor/api'
import { PhoneQuestions } from 'components/pages/phone-number-extractor/faq'
import { HowItWorks } from 'components/pages/phone-number-extractor/how-it-works'
import { PHONE_TOOL } from 'components/pages/phone-number-extractor/shared'
import { STRUCTURED_DATA } from 'components/pages/phone-number-extractor/structured-data'

export const Head = () => (
  <Meta
    title='Phone Number Extractor: Free, from Websites and Text'
    description='Find the phone numbers in any web page or text and get them in one international format. Choose a country for local numbers. Free, with CSV export.'
    noSuffix
    structured={STRUCTURED_DATA}
  />
)

const PhoneNumberExtractorTool = () => (
  <ContactToolPage
    tool={PHONE_TOOL}
    HowItWorks={HowItWorks}
    Api={PhonesApi}
    Questions={PhoneQuestions}
  />
)

export default PhoneNumberExtractorTool
