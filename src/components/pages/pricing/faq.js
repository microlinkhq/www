import React from 'react'

import { Link } from 'components/elements/Link'
import Faq from 'components/patterns/Faq/Faq'
import { SignupLink } from 'components/patterns/SignupLink'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import { theme, SECTION_VERTICAL_SPACING } from 'theme'

const FAQ_ITEMS = [
  {
    question: 'Is there really a free plan?',
    text: `Yes. The free plan is forever free, no credit card required. Sign up and you get an API key with ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day and the same screenshot, PDF, metadata, markdown, search, insights and SDK capabilities used on paid plans. It runs up to ${FREE_PLAN_CONCURRENT_REQUESTS} concurrent requests, so it\u2019s for trying the API, prototypes and evaluation. When you outgrow it, upgrade in a click.`,
    answer: (
      <>
        <div>
          Yes. The free plan is forever free, no credit card required. Sign up
          and you get an API key with {FREE_PLAN_REQUESTS_PER_DAY}
          &nbsp;requests per day on the{' '}
          <Link href='/docs/api/basics/endpoint'>endpoint</Link>, with the same
          screenshot, PDF, metadata, markdown, search, insights and SDK
          capabilities used on paid plans.
        </div>
        <div>
          It runs up to {FREE_PLAN_CONCURRENT_REQUESTS} concurrent requests, so
          it&apos;s for trying the API, prototypes and evaluation. When you
          outgrow it, upgrade in a click.
        </div>
      </>
    )
  },
  {
    question: 'What counts as a request?',
    text: 'One request is one API call to a Microlink endpoint: screenshot, PDF, metadata, insights, or any other. Responses served from cache don\u2019t count against your quota, and they return from our edge in milliseconds.',
    answer: (
      <>
        <div>
          One request is one API call to a Microlink endpoint: screenshot, PDF,
          metadata, insights, or any other. Responses served from cache
          don&apos;t count against your quota, and they return from our edge in
          milliseconds.
        </div>
      </>
    )
  },
  {
    question: 'What happens if I exceed my quota?',
    text: 'You\u2019re never billed by surprise. We notify you at 80% usage so you can upgrade before hitting the ceiling. If you do reach 100%, requests are paused until the next billing cycle or until you upgrade. No overage fees.',
    answer: (
      <>
        <div>
          You&apos;re never billed by surprise. We notify you at 80% usage so
          you can upgrade before hitting the ceiling. If you do reach 100%,
          requests are paused until the next billing cycle or until you upgrade.
          No overage fees.
        </div>
      </>
    )
  },
  {
    question: 'Can I change plan at any time?',
    text: 'Yes. Upgrades take effect immediately and are pro-rated; downgrades apply at the start of the next billing cycle. Just email hello@microlink.io from the address you signed up with.',
    answer: (
      <>
        <div>
          Yes. Upgrades take effect immediately and are pro-rated; downgrades
          apply at the start of the next billing cycle. Just email{' '}
          <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link> from
          the address you signed up with.
        </div>
      </>
    )
  },
  {
    question: 'Can I cancel anytime?',
    text: 'On Free and the self-serve paid plans, yes. No contracts, no commitments. Cancel by sending an email to hello@microlink.io and we\u2019ll process it within 24 hours. You keep access through the end of your paid period. Business and Enterprise follow the terms of the contract you signed, including any annual commitment.',
    answer: (
      <>
        <div>
          On Free and the self-serve paid plans, yes. No contracts, no
          commitments. Cancel by sending an email to{' '}
          <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link> and
          we&apos;ll process it within 24 hours. You keep access through the end
          of your paid period.
        </div>
        <div>
          Business and Enterprise follow the terms of the contract you signed,
          including any annual commitment.
        </div>
      </>
    )
  },
  {
    question: 'Do you offer annual billing?',
    text: 'Annual contracts are available on Business and Enterprise with a 10% discount. There are no volume discounts. Contact hello@microlink.io with your expected volume and we\u2019ll send a quote.',
    answer: (
      <>
        <div>
          Annual contracts are available on{' '}
          <Link href='/enterprise'>Business</Link> and{' '}
          <Link href='/enterprise'>Enterprise</Link> with a 10% discount. There
          are no volume discounts. Contact{' '}
          <Link href='mailto:hello@microlink.io?subject=Annual%20billing'>
            hello@microlink.io
          </Link>{' '}
          with your expected volume and we&apos;ll send a quote.
        </div>
      </>
    )
  },
  {
    question: 'How is payment processed?',
    text: 'Card payments are handled by Stripe, the same provider trusted by Twitter, Pinterest, and Lyft. We never see or store your card details. Invoices are emailed automatically each cycle. On Business and Enterprise you can also pay by bank transfer against an invoice.',
    answer: (
      <>
        <div>
          Card payments are handled by Stripe, the same provider trusted by
          Twitter, Pinterest, and Lyft. We never see or store your card details.
          Invoices are emailed automatically each cycle. On{' '}
          <Link href='/enterprise'>Business</Link> and{' '}
          <Link href='/enterprise'>Enterprise</Link> you can also pay by bank
          transfer against an invoice.
        </div>
      </>
    )
  },
  {
    question: 'Can I pay by invoice instead of card?',
    text: 'Yes, on Business and Enterprise. Invoices are paid by bank transfer with net 30 terms, and reference your PO number. Hobby, Plus, Pro, Growth and Scale are self-serve by card. The purchase flow, from legal entity and VAT number to the first invoice, is on https://microlink.io/enterprise.',
    answer: (
      <>
        <div>
          Yes, on <Link href='/enterprise'>Business</Link> and{' '}
          <Link href='/enterprise'>Enterprise</Link>. Invoices are paid by bank
          transfer with net 30 terms, and reference your PO number. Hobby, Plus,
          Pro, Growth and Scale are self-serve by card.
        </div>
        <div>
          The purchase flow, from legal entity and VAT number to the first
          invoice, is on the{' '}
          <Link href='/enterprise'>Business & Enterprise page</Link>.
        </div>
      </>
    )
  },
  {
    question: 'Do you sign NDAs, DPAs or MSAs?',
    text: 'Yes, on Business and Enterprise: an NDA, a GDPR-compliant DPA and a service agreement, signed by both parties. We also complete vendor assessments and procurement questionnaires on request. Free and the self-serve paid plans run on our standard Terms of Service, and our standard DPA is published at https://microlink.io/dpa.',
    answer: (
      <>
        <div>
          Yes, on <Link href='/enterprise'>Business</Link> and{' '}
          <Link href='/enterprise'>Enterprise</Link>: an NDA, a GDPR-compliant
          DPA and a service agreement, signed by both parties. We also complete
          vendor assessments and procurement questionnaires on request.
        </div>
        <div>
          Free and the self-serve paid plans run on our standard{' '}
          <Link href='/terms'>Terms of Service</Link>. Our standard{' '}
          <Link href='/dpa'>DPA</Link> is published.
        </div>
      </>
    )
  },
  {
    question: 'Do you offer refunds?',
    text: 'If something goes wrong on our side, we\u2019ll make it right, including refunds. Reach out at hello@microlink.io and we\u2019ll review your case personally.',
    answer: (
      <>
        <div>
          If something goes wrong on our side, we&apos;ll make it right,
          including refunds. Reach out at{' '}
          <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link> and
          we&apos;ll review your case personally.
        </div>
      </>
    )
  },
  {
    question: "What's your SLA?",
    text: 'We commit to 99.9% uptime (three nines) on paid plans. You can monitor live availability and incident history on our status page at https://microlink.io/status.',
    answer: (
      <>
        <div>
          We commit to 99.9% uptime (three nines) on paid plans. You can monitor
          live availability and incident history on our{' '}
          <Link href='/status'>status page</Link>.
        </div>
      </>
    )
  },
  {
    question: 'When do I need Enterprise?',
    text: 'Enterprise makes sense when you need dedicated infrastructure: your own API endpoint and browser pool, dedicated CDN distribution, S3-compatible storage, or a custom SLA. If you need to buy as a company, with a contract, an invoice and payment terms, but not dedicated infrastructure, Business covers that. See https://microlink.io/enterprise for details, or email hello@microlink.io.',
    answer: (
      <>
        <div>
          Enterprise makes sense when you need dedicated infrastructure: your
          own API endpoint and browser pool, dedicated CDN distribution,
          S3-compatible storage, or a custom SLA.
        </div>
        <div>
          If you need to buy as a company, with a contract, an invoice and
          payment terms, but not dedicated infrastructure,{' '}
          <Link href='/enterprise'>Business</Link> covers that.
        </div>
        <div>
          See the <Link href='/enterprise'>Enterprise page</Link> for details,
          or email{' '}
          <Link href='mailto:hello@microlink.io?subject=Microlink%20Enterprise'>
            hello@microlink.io
          </Link>
          .
        </div>
      </>
    )
  },
  {
    question: 'How do I get an API key?',
    text: 'Sign up at dashboard.microlink.io and you get a free API key, no credit card required. Use it as a header in the API or as the apiKey option in the SDK. Paid plans add quota to the same account.',
    answer: (
      <>
        <div>
          Sign up at{' '}
          <SignupLink component={Link} cta='pricing:faq'>
            dashboard.microlink.io
          </SignupLink>{' '}
          and you get a free API key, no credit card required. Use it as a
          header in the{' '}
          <Link href='/docs/api/getting-started/overview'>API</Link> or as the{' '}
          <Link href='/docs/sdk/getting-started/overview/#authentication'>
            apiKey
          </Link>{' '}
          option in the{' '}
          <Link href='/docs/sdk/getting-started/overview'>SDK</Link>. Paid plans
          add quota to the same account.
        </div>
      </>
    )
  },
  {
    question: 'Other questions?',
    answer: (
      <>
        <div>
          We&apos;re a real team and we read every email. Reach us at{' '}
          <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link>. We
          usually reply within a few hours.
        </div>
      </>
    )
  }
]

export const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.filter(({ text }) => text).map(
    ({ question, text }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text }
    })
  )
}

const PricingFaq = () => (
  <Faq
    title='Pricing FAQs'
    caption='Everything you need to know before you pick a plan.'
    css={theme({
      bg: 'white',
      maxWidth: '100%',
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 4, 4]
    })}
    questions={FAQ_ITEMS}
  />
)

export default PricingFaq
