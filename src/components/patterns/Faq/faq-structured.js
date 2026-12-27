import toPlainText from './to-plain-text'

const faqStructured = questions => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: questions.map(({ question, text, answer = text }) => ({
    '@type': 'Question',
    name: toPlainText(question),
    acceptedAnswer: { '@type': 'Answer', text: toPlainText(answer) }
  }))
})

export default faqStructured
