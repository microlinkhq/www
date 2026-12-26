import React from 'react'

import { Section, SectionHeader } from 'components/patterns/ProductStory'
import { RequestExamples } from 'components/patterns/RequestExample'

import { BROWSER_EXAMPLES } from './examples'
import { BROWSER } from './shared'

export const BrowserPages = () => (
  <Section id='browser'>
    <SectionHeader title={BROWSER.title} caption={BROWSER.caption} />
    <RequestExamples examples={BROWSER_EXAMPLES} />
  </Section>
)
