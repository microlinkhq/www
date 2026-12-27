import { expect, test } from 'vitest'

import { FAQ_ITEMS as EMAIL_FAQ } from 'components/pages/email-extractor/faq'
import { STEPS as EMAIL_STEPS } from 'components/pages/email-extractor/how-it-works'
import { FAQ_ITEMS as PHONE_FAQ } from 'components/pages/phone-number-extractor/faq'
import { STEPS as PHONE_STEPS } from 'components/pages/phone-number-extractor/how-it-works'

import { faqText } from '../../../../utils/faq-text'

const textsOf = (faq, steps) => [
  ...faq.flatMap(item => [item.question, faqText(item)]),
  ...steps.flatMap(({ name, text }) => [name, text])
]

test('the pages share no question, answer or step', () => {
  const phoneTexts = new Set(textsOf(PHONE_FAQ, PHONE_STEPS))
  expect(
    textsOf(EMAIL_FAQ, EMAIL_STEPS).filter(text => phoneTexts.has(text))
  ).toEqual([])
})
