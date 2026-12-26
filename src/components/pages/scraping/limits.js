import React from 'react'

import {
  Section,
  SectionHeader,
  StoryCard,
  StoryCardGrid
} from 'components/patterns/ProductStory'

import { LIMITS } from './shared'

export const Limits = () => (
  <Section id='limits'>
    <SectionHeader title={LIMITS.title} caption={LIMITS.caption} />
    <StoryCardGrid $columns={2}>
      {LIMITS.items.map(item => (
        <StoryCard key={item.title} {...item} />
      ))}
    </StoryCardGrid>
  </Section>
)
