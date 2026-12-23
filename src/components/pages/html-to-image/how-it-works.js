import React from 'react'
import { Code, Link, Settings, Sparkles } from 'lucide-react'

import { HowItWorks as Steps } from 'components/patterns/Tools/marketing/how-it-works'

export const STEPS = [
  {
    icon: Code,
    title: 'Paste your HTML',
    description:
      'Paste HTML with its CSS, or start from a template. Write {{title}} where a value changes. The live preview updates as you type.'
  },
  {
    icon: Settings,
    title: 'Set the size',
    description:
      'Pick a social size like Open Graph, X or Instagram, 1x or 2x pixel density, and PNG or JPG.'
  },
  {
    icon: Sparkles,
    title: 'Generate',
    description:
      'Microlink renders the HTML and CSS in a real Chrome browser and returns the image.'
  },
  {
    icon: Link,
    title: 'Download or embed',
    description:
      'Save the image, or copy its URL. Change a value in the URL and the API renders a new image.'
  }
]

export const HowItWorks = () => (
  <Steps title='How to convert HTML to an image' steps={STEPS} />
)
