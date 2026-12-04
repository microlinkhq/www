import React from 'react'
import { ToolSteps } from 'components/patterns/Tools/ToolSteps'

export const STEPS = [
  {
    name: 'Paste the URL you will share',
    text: 'Paste the link to your article, product or landing page. It has to be public: the inspector opens it like any visitor, without a LinkedIn session.'
  },
  {
    name: 'See the LinkedIn card',
    text: 'Microlink reads the og:title, og:description, og:image and og:url tags of the page and draws the link card from them. An image under 401 px wide comes out as a small thumbnail, as on LinkedIn.'
  },
  {
    name: 'Fix what is missing',
    text: 'Every missing tag comes with a meta tag to paste into the head of the page. Publish the change and inspect again: each run reads the live page, not a cached copy.'
  }
]

export const HowItWorks = () => (
  <ToolSteps
    title='How to inspect a LinkedIn link preview'
    caption='Three steps, no LinkedIn account.'
    steps={STEPS}
  />
)
