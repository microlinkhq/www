import React from 'react'
import { ToolSteps } from 'components/patterns/Tools/ToolSteps'

export const STEPS = [
  {
    name: 'Paste the link',
    text: 'Copy the address of the page and paste it above. Any public page works, with or without https.'
  },
  {
    name: 'See every image',
    text: 'Press Get images. Microlink opens the page, runs its scripts when it needs them, and lists each image with its dimensions, format and size.'
  },
  {
    name: 'Download one or all',
    text: 'Press Download under an image to save it, or select the ones you want and save them in one ZIP. Copy URLs gives you the list of links instead.'
  }
]

export const HowItWorks = () => (
  <ToolSteps
    title='How to extract images from a website'
    caption='Three steps, in the browser you are using right now.'
    steps={STEPS}
  />
)
