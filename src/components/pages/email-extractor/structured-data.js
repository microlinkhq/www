import { toolStructuredData } from 'components/patterns/Tools/structured-data'
import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

export const STRUCTURED_DATA = toolStructuredData({
  name: TOOL_NAME,
  url: TOOL_URL,
  description:
    'Paste a link or any text and get every email address in it, to copy or download as CSV.',
  category: 'BusinessApplication',
  keywords:
    'email extractor, extract emails from website, extract emails from text, email address extractor',
  howTo: { name: 'How to extract emails', steps: STEPS },
  faqItems: FAQ_ITEMS
})
