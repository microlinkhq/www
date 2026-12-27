import React from 'react'

import { Link } from 'components/elements/Link'
import {
  Section,
  SectionHeader,
  StoryCard,
  StoryCardGrid
} from 'components/patterns/ProductStory'

import { OUTPUTS } from './shared'

export const Outputs = () => (
  <Section id='outputs'>
    <SectionHeader title={OUTPUTS.title} caption={OUTPUTS.caption} />
    <StoryCardGrid $columns={4}>
      {OUTPUTS.items.map(({ title, href, description }) => (
        <StoryCard
          key={title}
          title={<Link href={href}>{title}</Link>}
          description={description}
        />
      ))}
    </StoryCardGrid>
  </Section>
)
