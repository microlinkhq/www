import React from 'react'
import { Link } from 'components/elements/Link'
import { Questions } from 'components/patterns/ContactExtractor/questions'
import { MAX_COUNTRIES } from 'helpers/contacts'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

export const FAQ_ITEMS = [
  {
    question: 'Why is a phone number missing?',
    text: 'Usually because no country is chosen. Then only numbers that start with + are found, because (617) 253-1000 could belong to more than one country. Choose the country and extract again. A local number written with no spaces or dashes is left out, since it looks the same as an order number.'
  },
  {
    question: 'Which country do I choose?',
    text: `The one the numbers belong to, not yours. For a page with offices in several places, choose up to ${MAX_COUNTRIES}. When a local number is valid in more than one of them, the first you chose wins.`
  },
  {
    question: 'What format do the numbers come in?',
    text: 'International format, also called E.164: a plus sign, the country code and the number, with no spaces, like +16172531000. A number written in several ways on a page is listed once. Extensions are left out.'
  },
  {
    question: 'Does it check that a number works?',
    text: 'It checks that the number is valid for its country: the right length and a prefix that exists. It never calls it, so it can’t tell whether someone answers.'
  },
  {
    question: 'How many pages can I read for free?',
    text: `${FREE_PLAN_REQUESTS_PER_DAY} a day, with no login, because each link is one Microlink API request. Pasted text has no limit. Your browser reads it, and it is never sent anywhere.`,
    answer: (
      <div>
        <b>{FREE_PLAN_REQUESTS_PER_DAY}&nbsp;a day</b>, with no login, because
        each link is one Microlink API request. A{' '}
        <Link href='/pricing'>plan</Link> gives you more. Pasted text has no
        limit. Your browser reads it, and it is never sent anywhere.
      </div>
    )
  },
  {
    question: 'Can I call or text the numbers I find?',
    text: 'A business line, yes. A person’s number is personal data, and rules such as GDPR in Europe and the TCPA in the United States limit sales calls and messages. Check the ones that apply to you, and any do-not-call list, first.'
  },
  {
    question: 'Can I get the emails as well?',
    text: 'Yes, on the email extractor. The same read finds both, so when there are emails too, a link under your numbers opens them without using another request.',
    answer: (
      <div>
        Yes, on the <Link href='/tools/email-extractor'>email extractor</Link>.
        The same read finds both, so when there are emails too, a link under
        your numbers opens them without using another request.
      </div>
    )
  },
  {
    question: 'Can I extract phone numbers with an API?',
    text: 'Yes. Send the link to the Microlink API with a data rule of type phone and the countries you expect. The answer is the list of numbers as JSON.',
    answer: (
      <div>
        Yes. Send the link to the Microlink API with a{' '}
        <Link href='/docs/api/parameters/data#phone-numbers'>
          data rule of type phone
        </Link>{' '}
        and the countries you expect. The answer is the list of numbers as JSON.
      </div>
    )
  }
]

export const PhoneQuestions = () => <Questions items={FAQ_ITEMS} />
