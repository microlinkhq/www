import React from 'react'
import { ToolSteps } from 'components/patterns/Tools/ToolSteps'

export const STEPS = [
  {
    name: 'Paste a link or your text',
    text: 'Use From a page for any public link. Use From text for an email thread, a document or a list you already have.'
  },
  {
    name: 'Choose the phone country',
    text: 'Numbers that start with + need nothing. To find local numbers too, choose up to five countries, most likely one first.'
  },
  {
    name: 'Copy or download',
    text: 'Press Extract. Each contact appears once. Copy one, copy a whole list, or download both as a CSV file.'
  }
]

export const HowItWorks = () => (
  <ToolSteps
    title='How to extract emails and phone numbers'
    caption='From a page or from text, in three steps.'
    steps={STEPS}
  />
)
