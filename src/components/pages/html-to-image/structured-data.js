import { toolStructuredData } from 'components/patterns/Tools/structured-data'
import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

export const STRUCTURED_DATA = toolStructuredData({
  name: TOOL_NAME,
  url: TOOL_URL,
  description:
    'Convert HTML to an image for free. Paste HTML and CSS or an Open Graph template, preview it live and download a PNG or JPG rendered in Chrome. No login.',
  category: 'DeveloperApplication',
  keywords:
    'html to image, html to png, html to jpg, css to image, html to image converter, convert html to image, html to image api, dynamic og image, og image generator, open graph image generator, open graph image size',
  howTo: {
    name: 'How to convert HTML to an image',
    steps: STEPS.map(({ title, description }) => ({
      name: title,
      text: description
    }))
  },
  faqItems: FAQ_ITEMS
})
