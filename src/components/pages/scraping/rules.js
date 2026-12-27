import React from 'react'

import { Section, SectionHeader } from 'components/patterns/ProductStory'
import { RequestExamples } from 'components/patterns/RequestExample'

import { RULE_EXAMPLES } from './examples'
import { RULES } from './shared'

export const Rules = () => (
  <Section id='rules'>
    <SectionHeader title={RULES.title} caption={RULES.caption} />
    <RequestExamples examples={RULE_EXAMPLES} />
  </Section>
)
