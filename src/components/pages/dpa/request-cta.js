import { theme } from 'theme'
import { trackEvent } from 'helpers/gtag'
import React from 'react'

import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import RequestCard from 'components/patterns/RequestCard/RequestCard'

import {
  DPA_LEAD_REF,
  DPA_MAILTO
} from 'components/pages/enterprise/lead-mailto'

const REQUEST_DPA_HREF = `/enterprise?ref=${DPA_LEAD_REF}`

const RELATED_LINKS = [
  { href: '/enterprise', label: 'Business & Enterprise' },
  { href: '/subprocessors', label: 'Subprocessors' },
  { href: '/insurance', label: 'Insurance' },
  { href: '/terms', label: 'Terms of service' }
]

const RequestDpaButton = ({ location }) => (
  <Button
    as='a'
    href={REQUEST_DPA_HREF}
    onClick={() => trackEvent('dpa request', { location })}
  >
    Request a signed DPA
  </Button>
)

export const RequestCta = () => (
  <RequestCard
    id='request'
    title='Need a countersigned DPA?'
    body='Legal or procurement needs a signed copy, Annex I filled in for your use case, the SCCs, the UK Addendum or the Swiss amendments? We handle it end to end, security questionnaires and vendor onboarding included.'
    actions={
      <>
        <RequestDpaButton location='request' />
        <Link href={DPA_MAILTO} externalIcon={false}>
          Or email us
        </Link>
      </>
    }
  />
)

export const RequestSignedCta = () => (
  <RequestCard
    id='request-signed'
    title='Need it signed?'
    body='We countersign, fill in Annex I for your use case and handle the paperwork your vendor process asks for.'
    actions={<RequestDpaButton location='request-signed' />}
  >
    <Flex
      as='nav'
      aria-label='Related'
      css={theme({ pt: 3, gap: 3, flexWrap: 'wrap' })}
    >
      {RELATED_LINKS.map(({ href, label }) => (
        <Link key={href} href={href}>
          {label}
        </Link>
      ))}
    </Flex>
  </RequestCard>
)
