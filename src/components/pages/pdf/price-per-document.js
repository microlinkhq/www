import React from 'react'
import { SpeedBand } from 'components/patterns/SpeedBand'
import { MICROLINK_PDF_OFFER, MICROLINK_PDF_PER_THOUSAND } from './alternative'

export const PDF_APIS_COMPARISON_HREF = '/blog/best-html-to-pdf-apis'

export const PricePerDocument = () => (
  <SpeedBand
    id='price-per-document'
    title='One request per PDF'
    subtitle='whatever it weighs'
    href={PDF_APIS_COMPARISON_HREF}
    linkLabel='Compare HTML to PDF APIs'
  >
    A one-page receipt and a photo-heavy report cost the same.
    <br />
    {MICROLINK_PDF_OFFER} a month on Pro, about ${MICROLINK_PDF_PER_THOUSAND}{' '}
    per 1,000, with no rate limit on paid plans.
  </SpeedBand>
)
