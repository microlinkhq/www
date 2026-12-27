import React from 'react'
import { layout, theme } from 'theme'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'

const OTHER_QUESTIONS = {
  question: 'Other questions?',
  answer: (
    <div>
      We’re always available at{' '}
      <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link>.
    </div>
  )
}

const withAnswer = ({ text, answer = <div>{text}</div>, ...item }) => ({
  ...item,
  text,
  answer
})

export const Questions = ({ items }) => (
  <Faq
    title='Questions'
    questions={[...items.map(withAnswer), OTHER_QUESTIONS]}
    css={theme({ pt: 0, px: 0, maxWidth: layout.small })}
  />
)
