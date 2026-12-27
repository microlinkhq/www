import React from 'react'
import { ToolSteps } from 'components/patterns/Tools/ToolSteps'

export const STEPS = [
  {
    name: 'Choose the countries',
    text: 'Skip this when every number starts with +. For local numbers, choose up to five countries, the most likely one first.'
  },
  {
    name: 'Give it a page or some text',
    text: 'A contact or offices page works best. You can also paste signatures, a directory or any block of text.'
  },
  {
    name: 'Take the numbers with you',
    text: 'They all come out the same way, like +16172531000, so a phone, a CRM or a spreadsheet can read them. Copy them or download a CSV file.'
  }
]

export const HowItWorks = () => (
  <ToolSteps
    title='How to extract phone numbers'
    caption='Written any way, returned in one format.'
    steps={STEPS}
  />
)
