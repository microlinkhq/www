import React from 'react'
import { Link } from 'components/elements/Link'
import { Questions } from 'components/patterns/ContactExtractor/questions'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

export const FAQ_ITEMS = [
  {
    question: 'Is the email extractor free?',
    text: `Yes, with no login. Pasted text has no limit, because your browser does the work. Each link you open is one Microlink API request, and you get ${FREE_PLAN_REQUESTS_PER_DAY} per day.`,
    answer: (
      <div>
        Yes, with no login. Pasted text has no limit, because your browser does
        the work. Each link you open is one Microlink API request, and you get{' '}
        <b>{FREE_PLAN_REQUESTS_PER_DAY}&nbsp;per day</b>. Need more? Pick a{' '}
        <Link href='/pricing'>plan</Link>, sign in, and the same page runs on
        your account.
      </div>
    )
  },
  {
    question: 'Do you see the text I paste?',
    text: 'No. The text is read in your browser and is never sent to Microlink or anyone else. Only a link you paste is sent, because Microlink has to open that page.'
  },
  {
    question: 'Which emails does it find?',
    text: 'Every address in the page or the text, including ones written as name [at] example [dot] com. Repeated addresses are listed once, in lowercase. It doesn’t guess addresses, and it doesn’t check that an inbox exists.'
  },
  {
    question: 'Does it read the whole website?',
    text: 'No. It reads the one page you paste. Addresses are usually on the contact, about or legal page, so start there. The sitemap tool lists the pages of a site.',
    answer: (
      <div>
        No. It reads the one page you paste. Addresses are usually on the
        contact, about or legal page, so start there. The{' '}
        <Link href='/tools/sitemap'>sitemap tool</Link> lists the pages of a
        site.
      </div>
    )
  },
  {
    question: 'Can I email the addresses I find?',
    text: 'Not always. A published address is still personal data when it belongs to a person. Laws such as GDPR in Europe and CAN-SPAM in the United States set rules for storing it and for sending email nobody asked for. Check the ones that apply to you first.'
  },
  {
    question: 'Does it find phone numbers too?',
    text: 'They have their own page. When a page or a text also has phone numbers, a link under your emails opens them there, without using another request.',
    answer: (
      <div>
        They have their own page, the{' '}
        <Link href='/tools/phone-number-extractor'>phone number extractor</Link>
        . When a page or a text also has phone numbers, a link under your emails
        opens them there, without using another request.
      </div>
    )
  },
  {
    question: 'Can I extract emails from my own code?',
    text: 'Yes. It is a single Microlink API request with a data rule of type email. The SDK has an emails method that returns the list.',
    answer: (
      <div>
        Yes. It is a single Microlink API request with a{' '}
        <Link href='/docs/api/parameters/data'>data rule</Link> of type email.
        The SDK has an{' '}
        <Link href='/docs/sdk/methods/emails'>emails method</Link> that returns
        the list.
      </div>
    )
  }
]

export const EmailQuestions = () => <Questions items={FAQ_ITEMS} />
