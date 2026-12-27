import { toolStructuredData } from 'components/patterns/Tools/structured-data'
import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

export const STRUCTURED_DATA = toolStructuredData({
  name: TOOL_NAME,
  url: TOOL_URL,
  description:
    'Find the phone numbers in a web page or a block of text and get them in international format, to copy or download as CSV.',
  category: 'BusinessApplication',
  keywords:
    'phone number extractor, extract phone numbers from website, extract phone numbers from text, phone number finder',
  howTo: { name: 'How to extract phone numbers', steps: STEPS },
  faqItems: FAQ_ITEMS
})
