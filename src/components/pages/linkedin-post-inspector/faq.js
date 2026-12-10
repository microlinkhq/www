import React from 'react'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import { LINKEDIN_HELP_URL, SHARING_DEBUGGER_PATH } from './shared'

export const FAQ_ITEMS = [
  {
    question: 'What does this LinkedIn Post Inspector check?',
    text: 'It shows the link card LinkedIn draws when someone shares your URL, and checks the four Open Graph tags LinkedIn reads: og:title, og:description, og:image and og:url. Each missing tag comes with a meta tag ready to paste into the head of the page.',
    answer: (
      <div>
        It shows the link card LinkedIn draws when someone shares your URL, and
        checks the four Open Graph tags LinkedIn reads: <i>og:title</i>,{' '}
        <i>og:description</i>, <i>og:image</i> and <i>og:url</i>. Each missing
        tag comes with a meta tag ready to paste into the head of the page.
      </div>
    )
  },
  {
    question: 'Do I need to log in to LinkedIn?',
    text: "No. LinkedIn's official Post Inspector sends you to its sign-in page before it inspects a URL. This inspector needs no LinkedIn account and no Microlink account.",
    answer: (
      <div>
        No. LinkedIn&apos;s official Post Inspector sends you to its sign-in
        page before it inspects a URL. This inspector needs no LinkedIn account
        and no Microlink account.
      </div>
    )
  },
  {
    question: 'Which og tags does LinkedIn need?',
    text: "LinkedIn's help page Make your website shareable on LinkedIn lists four og tags that must exist: og:title, og:image, og:description and og:url. A page title or a meta description alone is not on that list.",
    answer: (
      <div>
        LinkedIn&apos;s help page{' '}
        <Link href={LINKEDIN_HELP_URL}>
          Make your website shareable on LinkedIn
        </Link>{' '}
        lists four og tags that must exist: <i>og:title</i>, <i>og:image</i>,{' '}
        <i>og:description</i> and <i>og:url</i>. A page title or a meta
        description alone is not on that list.
      </div>
    )
  },
  {
    question: 'What image size does LinkedIn need for a link preview?',
    text: 'At least 1200 × 627 pixels, a 1.91:1 ratio and no more than 5 MB, according to the same LinkedIn help page. Images under 401 pixels wide show as a small thumbnail next to the title, and the preview here draws them that way.',
    answer: (
      <div>
        At least <b>1200&nbsp;×&nbsp;627&nbsp;pixels</b>, a <b>1.91:1</b> ratio
        and no more than <b>5&nbsp;MB</b>, according to the same LinkedIn help
        page. Images under 401&nbsp;pixels wide show as a small thumbnail next
        to the title, and the preview here draws them that way.
      </div>
    )
  },
  {
    question: 'Why does LinkedIn still show the old preview?',
    text: 'LinkedIn keeps the data it read from your page the last time. This inspector reads the live page on every run, so it tells you whether your fix is online. To make LinkedIn read the page again, its own Post Inspector lets a signed-in member request a re-scrape.',
    answer: (
      <div>
        LinkedIn keeps the data it read from your page the last time. This
        inspector reads the live page on every run, so it tells you whether your
        fix is online. To make LinkedIn read the page again, its own Post
        Inspector lets a signed-in member request a re-scrape.
      </div>
    )
  },
  {
    question: 'Is this a LinkedIn preview tool for posts I am writing?',
    text: 'It previews links, not post text. It shows the card LinkedIn adds when a post contains your URL. To see how the text of a post will look, use the LinkedIn editor itself.',
    answer: (
      <div>
        It previews links, not post text. It shows the card LinkedIn adds when a
        post contains your URL. To see how the text of a post will look, use the
        LinkedIn editor itself.
      </div>
    )
  },
  {
    question: 'Is the LinkedIn Post Inspector free?',
    text: `Yes. Each inspection is one Microlink API request: ${KEYLESS_REQUESTS_PER_DAY} per day without an account, ${FREE_PLAN_REQUESTS_PER_DAY} per day with a free one.`,
    answer: (
      <div>
        Yes. Each inspection is one Microlink API request:{' '}
        <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;per day</b> without an account,{' '}
        <b>{FREE_PLAN_REQUESTS_PER_DAY}&nbsp;per day</b> with a free one.
      </div>
    )
  },
  {
    question: 'How do other networks show the same link?',
    text: 'The Sharing Debugger takes the same URL and draws the preview on X, Facebook, WhatsApp, Slack, Discord, Telegram and Google, next to LinkedIn, with a check of every other meta tag.',
    answer: (
      <div>
        The <Link href={SHARING_DEBUGGER_PATH}>Sharing Debugger</Link> takes the
        same URL and draws the preview on X, Facebook, WhatsApp, Slack, Discord,
        Telegram and Google, next to LinkedIn, with a check of every other meta
        tag.
      </div>
    )
  }
]

const QUESTIONS = [
  ...FAQ_ITEMS,
  {
    question: 'Other questions?',
    answer: (
      <div>
        We’re always available at{' '}
        <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link>.
      </div>
    )
  }
]

export const InspectorFaq = props => (
  <Faq title='Questions' questions={QUESTIONS} {...props} />
)
