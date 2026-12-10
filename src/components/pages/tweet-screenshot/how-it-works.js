import React from 'react'
import { ToolSteps } from 'components/patterns/Tools/ToolSteps'

export const STEPS = [
  {
    name: 'Copy the link to the post',
    text: 'Open the post on X and copy its URL from the address bar or the share menu. Links from x.com and twitter.com both work.'
  },
  {
    name: 'Paste it and pick a theme',
    text: 'Paste the link above, choose light or dark, and press Capture. Microlink opens the public embed of the post in a real browser and crops the image to the post card.'
  },
  {
    name: 'Download the PNG',
    text: 'Check the preview, then press Download PNG to save the image at twice the pixel density, sharp enough for slides and newsletters.'
  }
]

export const HowItWorks = () => (
  <ToolSteps
    title='How to turn a tweet into an image'
    caption='Three steps, in the browser you are using right now.'
    steps={STEPS}
  />
)
