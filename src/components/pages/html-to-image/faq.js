import React from 'react'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { SIZE_PRESETS } from './shared'

const SIZE_NAMES = SIZE_PRESETS.map(({ label }) => label)

const SIZE_LIST = `${SIZE_NAMES.slice(0, -1).join(', ')} and ${SIZE_NAMES.at(
  -1
)}`

export const FAQ_ITEMS = [
  {
    question: 'How do I convert HTML to an image?',
    text: 'Paste your HTML and CSS into the editor, or start from a template. Pick a size and PNG or JPG, and press Generate. When the image appears, press Download to save it, or copy its image URL.',
    answer: (
      <div>
        Paste your HTML and CSS into the editor, or start from a template. Pick
        a size and PNG or JPG, and press <b>Generate</b>. When the image
        appears, press <b>Download</b> to save it, or copy its image URL.
      </div>
    )
  },
  {
    question: 'Is the HTML to image converter free?',
    text: `Yes. Each image is one Microlink API request, ${FREE_PLAN_REQUESTS_PER_DAY} per day with or without a free account. No login and no watermark.`,
    answer: (
      <>
        <div>
          Yes. Each image is one Microlink API request,{' '}
          <b>{FREE_PLAN_REQUESTS_PER_DAY}&nbsp;per day</b> with or without a
          free account. No login and no watermark.
        </div>
        <div>
          Need more? Pick a <Link href='/pricing'>plan</Link>, sign in, and the
          same page runs on your account.
        </div>
      </>
    )
  },
  {
    question: 'Can I convert an HTML file to JPG or PNG?',
    text: 'Yes. Open the .html file in a text editor, copy the code and paste it into the editor above. Images, fonts and styles the file loads from your computer are not included, so link them by full URL.',
    answer: (
      <div>
        Yes. Open the .html file in a text editor, copy the code and paste it
        into the editor above. Images, fonts and styles the file loads from your
        computer are not included, so link them by full URL.
      </div>
    )
  },
  {
    question: 'Can I turn a web page into an image from its URL?',
    text: 'Yes, with a different tool. This one renders HTML you paste. For a page that is already online, paste its URL in the website screenshot tool, or in the full page screenshot tool to get the page from top to bottom.',
    answer: (
      <div>
        Yes, with a different tool. This one renders HTML you paste. For a page
        that is already online, paste its URL in the{' '}
        <Link href='/tools/website-screenshot'>website screenshot tool</Link>,
        or in the{' '}
        <Link href='/tools/website-screenshot/full-page'>
          full page screenshot tool
        </Link>{' '}
        to get the page from top to bottom.
      </div>
    )
  },
  {
    question: 'Which formats and sizes can I export?',
    text: `PNG and JPG, at the sizes social networks use: ${SIZE_LIST}. At 2x pixel density a 1200 by 630 card exports at 2400 by 1260 for sharp results on high density screens. Turn on Fit height to capture the whole page at the chosen width.`,
    answer: (
      <div>
        <b>PNG</b> and <b>JPG</b>, at the sizes social networks use: {SIZE_LIST}
        . At 2x pixel density a 1200 by 630 card exports at 2400 by 1260 for
        sharp results on high density screens. Turn on <b>Fit height</b> to
        capture the whole page at the chosen width.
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
    text: 'Yes. Start from one of the Open Graph templates, change the text and colors, and copy the image URL. Set it as the og:image of your page, with the title of that page in the URL, and every page gets its own image.',
    answer: (
      <div>
        Yes. Start from one of the Open Graph templates, change the text and
        colors, and copy the <b>image URL</b>. Set it as the og:image of your
        page, with the title of that page in the URL, and every page gets its
        own image.
      </div>
    )
  },
  {
    question: 'How do I make one image per page from a template?',
    text: 'Write {{name}} where a value changes, like {{title}} or {{author}}. Each one becomes a field under the editor and a parameter of the image URL. Change it in the URL and the API renders a new image, so one template covers every blog post, product or user. A value you leave out keeps the one you set in the tool.',
    answer: (
      <div>
        Write <b>{'{{name}}'}</b> where a value changes, like{' '}
        <b>{'{{title}}'}</b> or <b>{'{{author}}'}</b>. Each one becomes a field
        under the editor and a parameter of the image URL. Change it in the URL
        and the API renders a new image, so one template covers every blog post,
        product or user. A value you leave out keeps the one you set in the
        tool.
      </div>
    )
  },
  {
    question: 'Does JavaScript in my HTML run?',
    text: 'Yes. The HTML is loaded in a real Chrome browser, so inline scripts run before the image is taken. fetch, XHR and WebSocket are blocked there, so a call that works in the live preview fails in the image: write the data in your HTML or pass it as a variable.',
    answer: (
      <div>
        Yes. The HTML is loaded in a real Chrome browser, so inline scripts run
        before the image is taken. <b>fetch</b>, <b>XHR</b> and <b>WebSocket</b>{' '}
        are blocked there, so a call that works in the live preview fails in the
        image: write the data in your HTML or pass it as a variable.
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
    text: 'Yes. The image URL is a plain GET request to the Microlink API that answers with the image itself, so it works from any language, an img tag or a meta tag. To fill it from your code, set your values in the url parameter of that URL.',
    answer: (
      <div>
        Yes. The image URL is a plain GET request to the Microlink API that
        answers with the image itself, thanks to the{' '}
        <Link href='/docs/api/parameters/embed'>embed parameter</Link>, so it
        works from any language, an img tag or a meta tag. To fill it from your
        code, set your values in the url parameter of that URL.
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
