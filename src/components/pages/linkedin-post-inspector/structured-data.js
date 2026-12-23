import { toolStructuredData } from 'components/patterns/Tools/structured-data'
import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

export const STRUCTURED_DATA = toolStructuredData({
  name: TOOL_NAME,
  url: TOOL_URL,
  description:
    'Paste a URL to see the link card LinkedIn will show and which og:title, og:description, og:image and og:url tags are missing. No LinkedIn login.',
  category: 'DeveloperApplication',
  keywords:
    'linkedin post inspector, linkedin preview tool, linkedin link preview, linkedin og image checker, linkedin open graph',
  howTo: {
    name: 'How to inspect a LinkedIn link preview',
    steps: STEPS
  },
  faqItems: FAQ_ITEMS
})
