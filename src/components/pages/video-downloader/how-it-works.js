import React from 'react'
import { ToolSteps } from 'components/patterns/Tools/ToolSteps'

export const STEPS = [
  {
    name: 'Copy the link',
    text: 'Open the post or page that plays the video and copy its URL from the address bar or the share menu.'
  },
  {
    name: 'Paste it and find the video',
    text: 'Paste the link above and press Find video. Microlink opens the page in a real browser and resolves the video file behind the player.'
  },
  {
    name: 'Preview and download',
    text: 'Play the preview to check it is the right clip, then press Download to save the file the platform serves, in its original quality.'
  }
]

export const HowItWorks = () => (
  <ToolSteps
    title='How to download a video from a link'
    caption='Three steps, in the browser you are using right now.'
    steps={STEPS}
  />
)
