import React from 'react'
import { SpeedBand } from 'components/patterns/SpeedBand'
import { LOWEST_RATE_USD, TOP_PLAN } from 'helpers/pro-plans'
import { ENTRY_PDF_OFFER } from './alternative'

export const PDF_APIS_COMPARISON_HREF = '/blog/best-html-to-pdf-apis'

export const PricePerDocument = () => (
  <SpeedBand
    id='price-per-document'
    title='One request per PDF'
    subtitle='whatever it weighs'
    href={PDF_APIS_COMPARISON_HREF}
    linkLabel='Compare HTML to PDF APIs'
  >
    A one-page receipt and a photo-heavy report count the same.
    <br />
    {ENTRY_PDF_OFFER.name} is {ENTRY_PDF_OFFER.offer} a month, $
    {ENTRY_PDF_OFFER.perThousand} per 1,000. {TOP_PLAN.name} brings that down to{' '}
    {LOWEST_RATE_USD}, and no paid plan has a per-minute rate limit.
  </SpeedBand>
)
