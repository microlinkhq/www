import React from 'react'

import { CallToAction } from 'components/patterns/CallToAction'

const SENTENCE_BREAK = /(?<=[.!?])\s+/
const SIGNUP_SENTENCE = /free (api )?key/i

export const captionOf = body =>
  body
    .split(SENTENCE_BREAK)
    .filter((sentence, index) => index === 0 || !SIGNUP_SENTENCE.test(sentence))
    .join(' ')

export const titleOf = ({ headlinePrefix, headlineAccent }) =>
  `${headlinePrefix} ${headlineAccent}?`

export const StoryCallToAction = ({
  cta,
  action,
  facts,
  href,
  label,
  body,
  ...headline
}) => (
  <CallToAction
    title={titleOf(headline)}
    caption={captionOf(body)}
    cta={cta}
    action={action}
    facts={facts}
    links={href && label ? [{ href, label }] : []}
  />
)
