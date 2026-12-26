import React from 'react'

import { Section, SectionHeader } from 'components/patterns/ProductStory'

import { ScrapingPrimerVisual } from './primer-visual'
import { HOW } from './shared'

export const HowItWorks = () => (
  <Section id='how'>
    <SectionHeader title={HOW.title} caption={HOW.caption} />
    <ScrapingPrimerVisual />
  </Section>
)
