import { trackEvent } from 'helpers/gtag'
import React from 'react'

import { Button } from 'components/elements/Button/Button'
import { Link } from 'components/elements/Link'
import RequestCard from 'components/patterns/RequestCard/RequestCard'

import {
  INSURANCE_LEAD_REF,
  INSURANCE_MAILTO
} from 'components/pages/enterprise/lead-mailto'

const REQUEST_CERTIFICATE_HREF = `/enterprise?ref=${INSURANCE_LEAD_REF}`

export const RequestCertificateCta = () => (
  <RequestCard
    id='request'
    title='Need the certificate of insurance?'
    body='Procurement asks for proof of cover? Paid customers get the Hiscox certificate, and we ask Hiscox to name your company as an additional insured when your contract requires it.'
    actions={
      <>
        <Button
          as='a'
          href={REQUEST_CERTIFICATE_HREF}
          onClick={() =>
            trackEvent('insurance request', { location: 'request' })}
        >
          Request the certificate
        </Button>
        <Link href={INSURANCE_MAILTO} externalIcon={false}>
          Or email us
        </Link>
      </>
    }
  />
)
