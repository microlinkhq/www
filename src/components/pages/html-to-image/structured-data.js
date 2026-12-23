import { toolStructuredData } from 'components/patterns/Tools/structured-data'
import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

export const STRUCTURED_DATA = toolStructuredData({
  name: TOOL_NAME,
  url: TOOL_URL,
  description:
    'Convert HTML and CSS to PNG or JPG in a real Chrome browser. Open Graph templates, live preview and an image URL that renders on demand. Free, no login.',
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
