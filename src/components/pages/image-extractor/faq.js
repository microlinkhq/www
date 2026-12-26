import React from 'react'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

export const FAQ_ITEMS = [
  {
    question: 'How do I download all the images from a website?',
    text: 'Paste the link of the page, press Get images, and press Download. Every image is selected from the start, so you get them all in one ZIP. Clear the ones you don’t want first. It reads one page at a time, not the whole site.',
    answer: (
      <div>
        Paste the link of the page, press <b>Get images</b>, and press{' '}
        <b>Download</b>. Every image is selected from the start, so you get them
        all in one ZIP. Clear the ones you don’t want first. It reads one page
        at a time, not the whole site. To list the other pages, use the{' '}
        <Link href='/tools/sitemap'>sitemap tool</Link>.
      </div>
    )
  },
  {
    question: 'Is the image extractor free?',
    text: `Yes, with no login and no extension. Each page you open is one Microlink API request, and you get ${FREE_PLAN_REQUESTS_PER_DAY} per day. Saving images straight from their site is not counted.`,
    answer: (
      <div>
        Yes, with no login and no extension. Each page you open is one Microlink
        API request, and you get{' '}
        <b>{FREE_PLAN_REQUESTS_PER_DAY}&nbsp;per day</b>. Saving images straight
        from their site is not counted. Need more? Pick a{' '}
        <Link href='/pricing'>plan</Link>, sign in, and the same page runs on
        your account.
      </div>
    )
  },
  {
    question: 'Which images does it find?',
    text: 'Every image tag on the page, including lazy-loaded ones that keep their address in data-src. Repeated images are listed once and tracking pixels are left out. CSS backgrounds and inline SVG drawings are not listed.',
    answer: (
      <div>
        Every image tag on the page, including lazy-loaded ones that keep their
        address in <b>data-src</b>. Repeated images are listed once and tracking
        pixels are left out. CSS backgrounds and inline SVG drawings are not
        listed.
      </div>
    )
  },
  {
    question: 'Why do some images open in a new tab instead of downloading?',
    text: 'Some sites don’t let another page save their files. Those images get an Open image link: right-click the picture and choose Save image as. You can also get them through the API, which uses one request per image. The page asks before it spends any.',
    answer: (
      <div>
        Some sites don’t let another page save their files. Those images get an{' '}
        <b>Open image</b> link: right-click the picture and choose{' '}
        <b>Save image as…</b> You can also get them through the API, which uses
        one request per image. The page asks before it spends any.
      </div>
    )
  },
  {
    question: 'What format and quality do I get?',
    text: 'The file the image tag points to, unchanged: JPG, PNG, WebP, AVIF, GIF or SVG. We don’t resize it or compress it. When a page offers several sizes of an image, you get its default one.',
    answer: (
      <div>
        The file the image tag points to, unchanged: JPG, PNG, WebP, AVIF, GIF
        or SVG. We don’t resize it or compress it. When a page offers several
        sizes of an image, you get its default one.
      </div>
    )
  },
  {
    question: 'Can I use the images I download?',
    text: 'That depends on who owns them. Downloading an image doesn’t give you the right to publish it. Use images you own, that have a license that allows it, or that the owner lets you use.',
    answer: (
      <div>
        That depends on who owns them. Downloading an image doesn’t give you the
        right to publish it. Use images you own, that have a license that allows
        it, or that the owner lets you use.
      </div>
    )
  },
  {
    question: 'Can I extract images from my own code?',
    text: 'Yes. The page is a single Microlink API request with a data rule for the image tags. The SDK has an images method that returns the list of URLs.',
    answer: (
      <div>
        Yes. The page is a single Microlink API request with a{' '}
        <Link href='/docs/api/parameters/data'>data rule</Link> for the image
        tags. The SDK has an{' '}
        <Link href='/docs/sdk/methods/images'>images method</Link> that returns
        the list of URLs.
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

export const ImagesFaq = props => (
  <Faq title='Questions' questions={QUESTIONS} {...props} />
)
