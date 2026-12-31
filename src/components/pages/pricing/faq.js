import React from 'react'

import { Link } from 'components/elements/Link'
import Faq from 'components/patterns/Faq/Faq'
import faqStructured from 'components/patterns/Faq/faq-structured'
import { DashboardLink, SignupLink } from 'components/patterns/SignupLink'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import { theme, SECTION_VERTICAL_SPACING } from 'theme'

const SUBSCRIPTIONS_PATH = '/subscriptions'

const FAQ_ITEMS = [
  {
    question: 'Is there really a free plan?',
    answer: (
      <>
        <div>
          Yes. The free plan is forever free, no credit card required, and it
          covers <Link href='/free'>every API</Link>. Sign up and you get an API
          key with {FREE_PLAN_REQUESTS_PER_DAY}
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
    answer: (
      <>
        <div>
          Yes, on the self-serve paid plans. Upgrade or downgrade from{' '}
          <DashboardLink
            cta='pricing:faq-change-plan'
            dashboardPath={SUBSCRIPTIONS_PATH}
          >
            your dashboard
          </DashboardLink>
          , and the new quota is active right away.
        </div>
        <div>
          When you upgrade, you pay the pro-rated difference at that moment.
          When you downgrade, the credit goes to your next invoice. You can
          downgrade once your usage this cycle fits the smaller plan.
        </div>
      </>
    )
  },
  {
    question: 'Can I cancel anytime?',
    answer: (
      <>
        <div>
          Yes, on the self-serve paid plans. No contracts, no commitments.
          Cancel from{' '}
          <DashboardLink
            cta='pricing:faq-cancel'
            dashboardPath={SUBSCRIPTIONS_PATH}
          >
            your dashboard
          </DashboardLink>
          , no email needed.
        </div>
        <div>
          It takes effect immediately: the API key of that plan stops working
          and you&apos;re not charged for it again. The free plan has nothing to
          cancel.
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
  }
]

const CONTACT_QUESTION = {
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

export const FAQ_SCHEMA = faqStructured(FAQ_ITEMS)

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
    questions={[...FAQ_ITEMS, CONTACT_QUESTION]}
  />
)

export default PricingFaq
