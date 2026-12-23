import React from 'react'
import { CallToAction as FreeKeyCallToAction } from 'components/patterns/CallToAction'
import { LangLandingsNav } from 'components/patterns/LangLandings'

export const CallToAction = () => (
  <FreeKeyCallToAction
    outcome='going from URL to metadata in seconds'
    cta='metadata:footer-cta'
  >
    <LangLandingsNav path='/metadata' label='Language guides' />
  </FreeKeyCallToAction>
)
