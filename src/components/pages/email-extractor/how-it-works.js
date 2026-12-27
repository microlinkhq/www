import React from 'react'
import { ToolSteps } from 'components/patterns/Tools/ToolSteps'

export const STEPS = [
  {
    name: 'Paste a link or your text',
    text: 'Use From a page for any public link. Use From text for an email thread, a document or a list you already have.'
  },
  {
    name: 'Press Extract',
    text: 'Addresses in links, in plain text and written as name [at] example [dot] com are all read. Each one appears once, in lowercase.'
  },
  {
    name: 'Copy or download',
    text: 'Copy one address, copy the whole list to paste it into a To field or a sheet, or download it as a CSV file.'
  }
]

export const HowItWorks = () => (
  <ToolSteps
    title='How to extract emails'
    caption='From a page or from text, in three steps.'
    steps={STEPS}
  />
)
