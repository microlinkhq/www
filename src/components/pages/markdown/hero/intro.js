import React from 'react'
import { SignupHeroCopy } from 'components/patterns/BrowserHero/HeroCopy'

export const HeroIntro = () => (
  <SignupHeroCopy
    title='URL to Markdown API'
    description='The Markdown API for apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown. A page costs about 80% fewer tokens than raw HTML. Every request costs the same.'
    cta='markdown:hero'
    descriptionAs='p'
  />
)
