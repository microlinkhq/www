import React from 'react'

import { theme } from 'theme'

import Box from 'components/elements/Box'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import { Link } from 'components/elements/Link'
import {
  ProductComparison,
  Section,
  SectionHeader,
  SectionNote,
  StoryCard,
  StoryCardGrid
} from 'components/patterns/ProductStory'
import { SideBySide } from 'components/patterns/RequestExample/side-by-side'

import { COMPARISON } from './comparison'
import { WEBHOOK_CHECK, WEBHOOK_REQUEST } from './example'
import { CrawlFlowVisual } from './flow-visual'
import { HOW, LIMITS, OUTPUTS, WEBHOOK } from './shared'

export const HowItWorks = () => (
  <Section id='how'>
    <SectionHeader title={HOW.title} caption={HOW.caption} />
    <Box css={theme({ display: ['none', 'none', 'block'] })}>
      <CrawlFlowVisual />
    </Box>
  </Section>
)

export const Outputs = () => (
  <Section id='outputs'>
    <SectionHeader title={OUTPUTS.title} caption={OUTPUTS.caption} />
    <StoryCardGrid $columns={3}>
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

export const Webhook = () => (
  <Section id='webhook'>
    <SectionHeader title={WEBHOOK.title} caption={WEBHOOK.caption} />
    <SideBySide>
      <CodeEditor autoHeight language='bash' title='Start the crawl'>
        {WEBHOOK_REQUEST}
      </CodeEditor>
      <CodeEditor autoHeight language='javascript' title='Check the delivery'>
        {WEBHOOK_CHECK}
      </CodeEditor>
    </SideBySide>
    <SectionNote>{WEBHOOK.note}</SectionNote>
  </Section>
)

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

export const Comparison = () => <ProductComparison {...COMPARISON} />
