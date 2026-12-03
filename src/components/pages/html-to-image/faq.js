import React from 'react'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import { SIZE_LIMITS } from 'helpers/html-to-image'

const formatPixels = value => value.toLocaleString('en-US')

const SIZE_RANGE = `${formatPixels(SIZE_LIMITS.min)} to ${formatPixels(
  SIZE_LIMITS.max
)}`

export const FAQ_ITEMS = [
  {
    question: 'How do I convert HTML to an image?',
    text: 'Paste your HTML and CSS into the converter, set the width and height, pick PNG, JPG or WebP, and press Generate image. When the image appears, press Download to save it.',
    answer: (
      <div>
        Paste your HTML and CSS into the box at the top, set the width and
        height, pick PNG, JPG or WebP, and press <b>Generate image</b>. When the
        image appears, press <b>Download</b> to save it.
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
    text: `PNG, JPG and WebP. Width and height go from ${SIZE_RANGE} pixels, at 1x or 2x pixel density, so a 1200 by 630 card exports at 2400 by 1260 for sharp results on high density screens. Turn on Fit the height to the content to capture the whole page.`,
    answer: (
      <div>
        <b>PNG</b>, <b>JPG</b> and <b>WebP</b>. Width and height go from{' '}
        {SIZE_RANGE}&nbsp;pixels, at 1x or 2x pixel density, so a 1200 by 630
        card exports at 2400 by 1260 for sharp results on high density screens.
        Turn on <b>Fit the height to the content</b> to capture the whole page.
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
