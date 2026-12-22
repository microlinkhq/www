import React from 'react'
import { CallToAction as FreeKeyCallToAction } from 'components/patterns/CallToAction'
import { LangLandingsNav } from 'components/patterns/LangLandings'

export const CallToAction = () => (
  <FreeKeyCallToAction
    outcome='converting URLs to Markdown'
    cta='markdown:footer-cta'
  >
    <LangLandingsNav path='/markdown' label='Language guides' />
  </FreeKeyCallToAction>
)
