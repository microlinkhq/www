import React from 'react'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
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
    question: 'Why is a phone number missing?',
    text: 'Without a country, only numbers that start with + are found, because (617) 253-1000 could belong to more than one country. Choose the country and extract again. A local number written with no spaces or dashes is left out, since it looks the same as an order number.'
  },
  {
    question: 'Which emails does it find?',
    text: 'Every address in the page or the text, including ones written as name [at] example [dot] com. Repeated addresses are listed once, in lowercase. It doesn’t guess addresses, and it doesn’t check that an inbox exists.'
  },
  {
    question: 'Does it read the whole website?',
    text: 'No. It reads the one page you paste. Contacts are usually on the contact, about or legal page, so start there. The sitemap tool lists the pages of a site.',
    answer: (
      <div>
        No. It reads the one page you paste. Contacts are usually on the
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
    question: 'Can I extract emails and phone numbers from my own code?',
    text: 'Yes. The link mode is a single Microlink API request with two data rules, one of type email and one of type phone. The SDK has an emails method too.',
    answer: (
      <div>
        Yes. The link mode is a single Microlink API request with two{' '}
        <Link href='/docs/api/parameters/data#phone-numbers'>data rules</Link>,
        one of type email and one of type phone. The SDK has an{' '}
        <Link href='/docs/sdk/methods/emails'>emails method</Link> too.
      </div>
    )
  }
]

const QUESTIONS = [
  ...FAQ_ITEMS.map(({ question, text, answer = <div>{text}</div> }) => ({
    question,
    text,
    answer
  })),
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

export const ContactsFaq = props => (
  <Faq title='Questions' questions={QUESTIONS} {...props} />
)
