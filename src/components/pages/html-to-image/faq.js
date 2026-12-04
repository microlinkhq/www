import React from 'react'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import { SIZE_PRESETS } from './shared'

const SIZE_NAMES = SIZE_PRESETS.map(({ label }) => label)

const SIZE_LIST = `${SIZE_NAMES.slice(0, -1).join(', ')} and ${SIZE_NAMES.at(
  -1
)}`

export const FAQ_ITEMS = [
  {
    question: 'How do I convert HTML to an image?',
    text: 'Paste your HTML and CSS into the editor, or start from a template. Pick a size and PNG, JPG or WebP, and press Generate. When the image appears, press Download to save it.',
    answer: (
      <div>
        Paste your HTML and CSS into the editor, or start from a template. Pick
        a size and PNG, JPG or WebP, and press <b>Generate</b>. When the image
        appears, press <b>Download</b> to save it.
      </div>
    )
  },
  {
    question: 'Is the HTML to image converter free?',
    text: `Yes. Each image is one Microlink API request: ${KEYLESS_REQUESTS_PER_DAY} per day without an account, ${FREE_PLAN_REQUESTS_PER_DAY} per day with a free one. No login and no watermark.`,
    answer: (
      <>
        <div>
          Yes. Each image is one Microlink API request:{' '}
          <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;per day</b> without an account,{' '}
          <b>{FREE_PLAN_REQUESTS_PER_DAY}&nbsp;per day</b> with a free one. No
          login and no watermark.
        </div>
        <div>
          Need more? Sign in or pick a <Link href='/pricing'>plan</Link> and the
          same page runs on your account.
        </div>
      </>
    )
  },
  {
    question: 'Which formats and sizes can I export?',
    text: `PNG, JPG and WebP, at the sizes social networks use: ${SIZE_LIST}. At 2x pixel density a 1200 by 630 card exports at 2400 by 1260 for sharp results on high density screens. Turn on Fit height to capture the whole page at the chosen width.`,
    answer: (
      <div>
        <b>PNG</b>, <b>JPG</b> and <b>WebP</b>, at the sizes social networks
        use: {SIZE_LIST}. At 2x pixel density a 1200 by 630 card exports at 2400
        by 1260 for sharp results on high density screens. Turn on{' '}
        <b>Fit height</b> to capture the whole page at the chosen width.
      </div>
    )
  },
  {
    question: 'What size should an Open Graph image be?',
    text: '1200 by 630 pixels, a ratio of about 1.9:1. It is the size Facebook, LinkedIn, Slack and most chat apps use for link previews. Keep the title and logo away from the edges, since some apps crop the sides. Pick Open Graph in the size menu and generate at 2x for a 2400 by 1260 image that stays sharp on high density screens.',
    answer: (
      <div>
        <b>1200&nbsp;×&nbsp;630 pixels</b>, a ratio of about 1.9:1. It is the
        size Facebook, LinkedIn, Slack and most chat apps use for link previews.
        Keep the title and logo away from the edges, since some apps crop the
        sides. Pick <b>Open Graph</b> in the size menu and generate at 2x for a
        2400&nbsp;×&nbsp;1260 image that stays sharp on high density screens.
      </div>
    )
  },
  {
    question: 'Can I make Open Graph images with it?',
    text: 'Yes. Start from one of the Open Graph templates, change the text and colors, and download the image. Set it as the og:image of your page. To make one image per page automatically, send the same HTML to the Microlink API from your build or your server.',
    answer: (
      <div>
        Yes. Start from one of the Open Graph templates, change the text and
        colors, and download the image. Set it as the og:image of your page. To
        make one image per page automatically, send the same HTML to the{' '}
        <Link href='/docs/api/parameters/function'>Microlink API</Link> from
        your build or your server.
      </div>
    )
  },
  {
    question: 'Does JavaScript in my HTML run?',
    text: 'Yes. The HTML is loaded in a real Chrome browser, so inline scripts run before the image is taken, the same as in the live preview.',
    answer: (
      <div>
        Yes. The HTML is loaded in a real Chrome browser, so inline scripts run
        before the image is taken, the same as in the live preview.
      </div>
    )
  },
  {
    question: 'How much HTML can I convert?',
    text: 'The HTML is compressed and sent in the request, so a typical page or card fits. Large images or fonts written inline as base64 can make it too big: link them by URL instead.',
    answer: (
      <div>
        The HTML is compressed and sent in the request, so a typical page or
        card fits. Large images or fonts written inline as base64 can make it
        too big: link them by URL instead.
      </div>
    )
  },
  {
    question: 'Can I convert HTML to an image from my code?',
    text: 'Yes. Send the HTML as a parameter to the Microlink API with the function parameter, set it as the page content, and return a screenshot. Every language that can make an HTTP request works.',
    answer: (
      <div>
        Yes. Send the HTML as a parameter to the Microlink API with the{' '}
        <Link href='/docs/api/parameters/function'>function parameter</Link>,
        set it as the page content, and return a screenshot. Every language that
        can make an HTTP request works.
      </div>
    )
  },
  {
    question: 'Who sees the HTML I paste?',
    text: 'Your HTML is sent to the Microlink API to be rendered, like any other API request. Do not paste passwords, API keys or personal data into it.',
    answer: (
      <div>
        Your HTML is sent to the Microlink API to be rendered, like any other
        API request. Do not paste passwords, API keys or personal data into it.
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

export const HtmlToImageFaq = props => (
  <Faq title='Questions' questions={QUESTIONS} {...props} />
)
