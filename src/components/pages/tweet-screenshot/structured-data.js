import { toolStructuredData } from 'components/patterns/Tools/structured-data'
import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

export const STRUCTURED_DATA = toolStructuredData({
  name: TOOL_NAME,
  url: TOOL_URL,
  description:
    'Paste the link to a post on X and download a PNG of the real post, in light or dark mode.',
  category: 'MultimediaApplication',
  keywords:
    'tweet screenshot, tweet to image, twitter screenshot generator, twitter post screenshot, tweet screenshot generator, tweet to image converter, tweet to png',
  howTo: {
    name: 'How to turn a tweet into an image',
    steps: STEPS
  },
  faqItems: FAQ_ITEMS
})
