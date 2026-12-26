import { toolStructuredData } from 'components/patterns/Tools/structured-data'
import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

export const STRUCTURED_DATA = toolStructuredData({
  name: TOOL_NAME,
  url: TOOL_URL,
  description:
    'Paste a link, see every image on the page with its size and format, and download one or all of them in a ZIP.',
  category: 'MultimediaApplication',
  keywords:
    'image extractor, website image downloader, extract images from website, download all images from website, image url extractor',
  howTo: {
    name: 'How to extract images from a website',
    steps: STEPS
  },
  faqItems: FAQ_ITEMS
})
