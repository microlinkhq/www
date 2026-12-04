import React from 'react'
import { Code, Download, Settings, Sparkles } from 'lucide-react'

import { HowItWorks as Steps } from 'components/pages/screenshot/tool/how-it-works'

export const STEPS = [
  {
    icon: Code,
    title: 'Paste your HTML',
    description:
      'Paste HTML with its CSS, or start from a template. The live preview updates as you type.'
  },
  {
    icon: Settings,
    title: 'Set the size',
    description:
      'Pick a social size like Open Graph, X or Instagram, 1x or 2x pixel density, and PNG, JPG or WebP.'
  },
  {
    icon: Sparkles,
    title: 'Generate',
    description:
      'Microlink renders the HTML and CSS in a real Chrome browser and returns the image.'
  },
  {
    icon: Download,
    title: 'Download',
    description: 'Save the image, or call the same API from your code.'
  }
]

export const HowItWorks = () => (
  <Steps title='How to convert HTML to an image' steps={STEPS} />
)
