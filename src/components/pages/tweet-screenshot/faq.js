import React from 'react'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import { USE_CASE_PATH } from './shared'

export const FAQ_ITEMS = [
  {
    question: 'How do I take a tweet screenshot?',
    text: 'Copy the link to the post on X, paste it into the tweet screenshot tool, pick light or dark, and press Capture. When the preview appears, press Download PNG to save the image.',
    answer: (
      <div>
        Copy the link to the post on X, paste it into the box at the top, pick
        light or dark, and press <b>Capture</b>. When the preview appears, press{' '}
        <b>Download PNG</b> to save the image.
      </div>
    )
  },
  {
    question: 'Is this a tweet screenshot generator that redraws the post?',
    text: 'No. Most tweet screenshot generators rebuild the post in their own template. This tool captures the embed card that X itself draws, so the name, the verified badge, the media, the date and the like count are the ones X shows.',
    answer: (
      <div>
        No. Most tweet screenshot generators rebuild the post in their own
        template. This tool captures the embed card that X itself draws, so the
        name, the verified badge, the media, the date and the like count are the
        ones X shows.
      </div>
    )
  },
  {
    question: 'Can I convert a tweet to an image in dark mode?',
    text: 'Yes. Pick Dark before or after you capture and the tool returns the same post on the dark card X uses for embeds. Switching the theme takes a new capture.',
    answer: (
      <div>
        Yes. Pick <b>Dark</b> before or after you capture and the tool returns
        the same post on the dark card X uses for embeds. Switching the theme
        takes a new capture.
      </div>
    )
  },
  {
    question: 'What format and size is the image?',
    text: 'A PNG of the post card, 550 CSS pixels wide and rendered at twice the pixel density, so the file is about 1,100 pixels wide. The height follows the post.',
    answer: (
      <div>
        A <b>PNG</b> of the post card, 550 CSS pixels wide and rendered at twice
        the pixel density, so the file is about 1,100&nbsp;pixels wide. The
        height follows the post.
      </div>
    )
  },
  {
    question: 'Does the screenshot include videos and long posts?',
    text: 'A post with a video comes out as a still frame with a play button, not as video. Long posts are cut where X adds its Show more link, as on any website that embeds them. The tool captures one post per link, not a thread.',
    answer: (
      <>
        <div>
          A post with a video comes out as a still frame with a play button, not
          as video. Long posts are cut where X adds its “Show more” link, as on
          any website that embeds them. The tool captures one post per link, not
          a thread.
        </div>
        <div>
          To save the video file instead, use the{' '}
          <Link href='/tools/video-downloader'>video downloader</Link>.
        </div>
      </>
    )
  },
  {
    question: 'What happens with a deleted tweet?',
    text: 'You get a clear message, never an empty image. Before showing anything, the tool checks that X returned the post card. If the post was deleted or the link is mistyped, it tells you there is nothing to capture.',
    answer: (
      <div>
        You get a clear message, never an empty image. Before showing anything,
        the tool checks that X returned the post card. If the post was deleted
        or the link is mistyped, it tells you there is nothing to capture.
      </div>
    )
  },
  {
    question: 'Is the tweet screenshot tool free?',
    text: `Yes. It needs no app, no browser extension and no X account. Each capture is one Microlink API request: ${KEYLESS_REQUESTS_PER_DAY} per day without an account, ${FREE_PLAN_REQUESTS_PER_DAY} per day with a free one.`,
    answer: (
      <>
        <div>
          Yes. It needs no app, no browser extension and no X account. Each
          capture is one Microlink API request:{' '}
          <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;per day</b> without an account,{' '}
          <b>{FREE_PLAN_REQUESTS_PER_DAY}&nbsp;per day</b> with a free one.
        </div>
        <div>
          Need more? Sign in or pick a <Link href='/pricing'>plan</Link> and the
          same page runs on your account.
        </div>
      </>
    )
  },
  {
    question: 'Is it allowed to screenshot and share someone’s tweet?',
    text: 'The tool reads only what X shows on the public embed of a post and never signs in to an account. The text and the media still belong to their author: credit or link the original post, and get permission before you use it commercially.',
    answer: (
      <div>
        The tool reads only what X shows on the public embed of a post and never
        signs in to an account. The text and the media still belong to their
        author: credit or link the original post, and get permission before you
        use it commercially.
      </div>
    )
  },
  {
    question: 'Can I turn tweets into PNG images from my own code?',
    text: 'Yes. The page is a single Microlink API request: the embed URL of the post with the screenshot element set to article. It returns the URL of the PNG, from any language or from the Microlink SDK.',
    answer: (
      <div>
        Yes. The page is a single Microlink API request: the embed URL of the
        post with the{' '}
        <Link href='/docs/api/parameters/screenshot/element'>
          screenshot element
        </Link>{' '}
        set to <b>article</b>. It returns the URL of the PNG, from any language
        or from the SDK. The guide to{' '}
        <Link href={USE_CASE_PATH}>screenshot tweets from your code</Link> has
        the full example.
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

export const ScreenshotFaq = props => (
  <Faq title='Questions' questions={QUESTIONS} {...props} />
)
