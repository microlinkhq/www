import React from 'react'
import { SignupHeroCopy } from 'components/patterns/BrowserHero/HeroCopy'

const ACTIONS_STYLE = {
  gap: [3, 3, 4, 4],
  flexDirection: ['column', 'row', 'row', 'row'],
  alignItems: ['flex-start', 'center', 'center', 'center']
}

export const HeroIntro = () => (
  <SignupHeroCopy
    title='Website metadata API for developers'
    description='The metadata API for apps and AI agents. Any URL, returned as normalized JSON from Open Graph, JSON-LD and HTML.'
    cta='metadata:hero'
    actionsStyle={ACTIONS_STYLE}
  />
)
