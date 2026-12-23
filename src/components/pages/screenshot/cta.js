import React from 'react'
import { CallToAction as FreeKeyCallToAction } from 'components/patterns/CallToAction'
import { LangLandingsNav } from 'components/patterns/LangLandings'

export const CallToAction = () => (
  <FreeKeyCallToAction
    outcome='capturing screenshots'
    cta='screenshot:footer-cta'
  >
    <LangLandingsNav path='/screenshot' label='Language guides' />
  </FreeKeyCallToAction>
)
