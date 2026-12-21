import React from 'react'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import { signupUrl } from 'helpers/dashboard-url'

export const FAQ_ITEMS = [
  {
    question: 'How do I download a video from a link?',
    text: 'Copy the link to the post or page that plays the video, paste it into the video downloader, and press Find video. When the preview appears, press Download to save the video file.',
    answer: (
      <div>
        Copy the link to the post or page that plays the video, paste it into
        the box at the top, and press <b>Find video</b>. When the preview
        appears, press <b>Download</b> to save the video file.
      </div>
    )
  },
  {
    question: 'Which sites does the video downloader work with?',
    text: 'It works with X (Twitter) posts, Facebook videos, Instagram videos, Streamable clips, and any web page that plays its own video file. TikTok videos need an API key, and so do most YouTube videos and any Instagram video that Instagram blocks: sign in to your free account and the downloader reads them. Signed out, it says the site blocks bots. If a page hides the file, you get a clear no video result instead of a broken download.',
    answer: (
      <>
        <div>
          It works with <b>X (Twitter)</b> posts, <b>Facebook</b> videos,{' '}
          <b>Instagram</b> videos, <b>Streamable</b> clips, and any web page
          that plays its own video file, such as a news article or a product
          page.
        </div>
        <div>
          <b>TikTok</b> videos need an API key, and so do most <b>YouTube</b>{' '}
          videos and any Instagram video that Instagram blocks. Sign in to your
          free account and the downloader reads them with your key. Signed out,
          it says the site blocks bots (
          <Link href='/docs/api/basics/error-codes#eproxyneeded'>
            EPROXYNEEDED
          </Link>
          ).{' '}
          <Link href={signupUrl({ cta: 'video-downloader-faq' })}>
            Get a free key
          </Link>
          .
        </div>
        <div>
          Some platforms keep the file behind a login or a private player. When
          that happens you get a clear “no video” result, never a broken file.
          For those links you can still{' '}
          <Link href='/tools/embed-url'>embed the video</Link> with its native
          player.
        </div>
      </>
    )
  },
  {
    question: 'Is the video downloader free?',
    text: `Yes. It needs no app and no browser extension. Each search is one Microlink API request: ${KEYLESS_REQUESTS_PER_DAY} per day without an account, ${FREE_PLAN_REQUESTS_PER_DAY} per day with a free one. The download itself is not counted.`,
    answer: (
      <>
        <div>
          Yes. It needs no app and no browser extension. Each search is one
          Microlink API request: <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;per day</b>{' '}
          without an account, <b>{FREE_PLAN_REQUESTS_PER_DAY}&nbsp;per day</b>{' '}
          with a free one. The download itself is not counted.
        </div>
        <div>
          Need more? Sign in or pick a <Link href='/pricing'>plan</Link> and the
          same page runs on your account.
        </div>
      </>
    )
  },
  {
    question: 'What quality and format will I get?',
    text: 'You get the file the platform serves, at the best quality it offers to a browser, usually MP4. YouTube serves an MP4 with sound at up to 360p. Play the preview to check it before you download. There is no watermark and no re-encoding.',
    answer: (
      <div>
        You get the file the platform serves, at the best quality it offers to a
        browser, usually <b>MP4</b>. YouTube serves an MP4 with sound at up to
        360p. Play the preview to check it before you download. We don’t add a
        watermark and we don’t re-encode, so what you save is the original file.
      </div>
    )
  },
  {
    question: 'Does it work on iPhone and Android?',
    text: 'Yes. It runs in any modern mobile browser. On iPhone, Safari saves the file to Downloads in the Files app. If the video opens in a new tab instead, tap the share button and choose Save to Files.',
    answer: (
      <div>
        Yes. It runs in any modern mobile browser. On iPhone, Safari saves the
        file to <b>Downloads</b> in the Files app. If the video opens in a new
        tab instead, tap the share button and choose <b>Save to Files</b>.
      </div>
    )
  },
  {
    question: 'Why does the video open in a new tab instead of downloading?',
    text: 'Some video hosts only let the browser open their files directly. The downloader then opens the original file in a new tab. Right-click the video and choose Save video as to keep it.',
    answer: (
      <div>
        Some video hosts only let the browser open their files directly. The
        downloader then opens the original file in a new tab. Right-click the
        video and choose <b>Save video as…</b> to keep it.
      </div>
    )
  },
  {
    question: 'Do you store the videos I download?',
    text: 'No. Microlink reads the page to find the video file and returns its address. The file goes straight from the platform to your browser and never passes through our servers.',
    answer: (
      <div>
        No. Microlink reads the page to find the video file and returns its
        address. The file goes straight from the platform to your browser and
        never passes through our servers.
      </div>
    )
  },
  {
    question: 'Is it legal to download videos?',
    text: 'It depends on the video and where you live. Download videos you own, that are in the public domain, or that the creator lets you save, and respect each platform’s terms of service and copyright.',
    answer: (
      <div>
        It depends on the video and where you live. Download videos you own,
        that are in the public domain, or that the creator lets you save, and
        respect each platform’s terms of service and copyright.
      </div>
    )
  },
  {
    question: 'Can I download videos from my own code?',
    text: 'Yes. The page is a single Microlink API request with the video parameter enabled. It returns the file URL with its size, duration, width and height, from any language or from the Microlink SDK.',
    answer: (
      <div>
        Yes. The page is a single Microlink API request with the{' '}
        <Link href='/docs/api/parameters/video'>video parameter</Link> enabled.
        It returns the file URL with its size, duration, width and height, from
        any language or from the <Link href='/docs/sdk/methods/video'>SDK</Link>
        .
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

export const VideoFaq = props => (
  <Faq title='Questions' questions={QUESTIONS} {...props} />
)
