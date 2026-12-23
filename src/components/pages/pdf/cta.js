import React from 'react'
import { CallToAction as FreeKeyCallToAction } from 'components/patterns/CallToAction'
import { LangLandingsNav } from 'components/patterns/LangLandings'

export const CallToAction = () => (
  <FreeKeyCallToAction outcome='generating PDFs' cta='pdf:footer-cta'>
    <LangLandingsNav path='/pdf' label='Language guides' />
  </FreeKeyCallToAction>
)
