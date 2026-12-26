export { sdkExample } from 'components/patterns/ExamplesSwitcher'

export const faqFromItems = items =>
  items.map(({ question, text, answer }) => ({
    question,
    text,
    answer: answer || text
  }))
