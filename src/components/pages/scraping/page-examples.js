import React from 'react'

import ExamplesSwitcher from 'components/patterns/ExamplesSwitcher'
import { Section, SectionHeader } from 'components/patterns/ProductStory'

import { toPanel } from './example-snippet'
import { LIVE_EXAMPLES } from './examples'
import { EXAMPLES } from './shared'

const VISIBLE_TABS = 5
const PANELS = LIVE_EXAMPLES.map(toPanel)

export const PageExamples = () => (
  <Section id='examples'>
    <SectionHeader title={EXAMPLES.title} caption={EXAMPLES.caption} />
    <ExamplesSwitcher panels={PANELS} visibleTabs={VISIBLE_TABS} />
  </Section>
)
