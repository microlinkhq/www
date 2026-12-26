import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import { Link } from 'components/elements/Link'
import {
  FeatureTable,
  Section,
  SectionHeader,
  StoryCard,
  StoryCardGrid,
  TableScroll
} from 'components/patterns/ProductStory'
import { RequestExamples } from 'components/patterns/RequestExample'

import { BROWSER_EXAMPLES, RULE_EXAMPLES, TYPE_EXAMPLES } from './examples'
import { ScrapingPrimerVisual } from './primer-visual'
import { BROWSER, HOW, LIMITS, OUTPUTS, RULES, TYPES } from './shared'

export const HowItWorks = () => (
  <Section id='how'>
    <SectionHeader title={HOW.title} caption={HOW.caption} />
    <ScrapingPrimerVisual />
  </Section>
)

export const Rules = () => (
  <Section id='rules'>
    <SectionHeader title={RULES.title} caption={RULES.caption} />
    <RequestExamples examples={RULE_EXAMPLES} />
  </Section>
)

const LinkedTable = styled(FeatureTable)`
  th a {
    ${theme({ color: 'link', _hover: { color: 'hoverLink' } })}
  }
`

const TypesTable = () => (
  <TableScroll>
    <LinkedTable>
      <thead>
        <tr>
          <th scope='col'>Type</th>
          <th scope='col'>What you get</th>
        </tr>
      </thead>
      <tbody>
        {TYPES.rows.map(({ type, returns, href }) => (
          <tr key={type}>
            <th scope='row'>
              <Link href={href}>{type}</Link>
            </th>
            <td>{returns}</td>
          </tr>
        ))}
      </tbody>
    </LinkedTable>
  </TableScroll>
)

export const Types = () => (
  <Section id='types'>
    <SectionHeader title={TYPES.title} caption={TYPES.caption} />
    <TypesTable />
    <Box css={theme({ pt: [4, 4, 5, 5] })}>
      <RequestExamples examples={TYPE_EXAMPLES} />
    </Box>
  </Section>
)

export const BrowserPages = () => (
  <Section id='browser'>
    <SectionHeader title={BROWSER.title} caption={BROWSER.caption} />
    <RequestExamples examples={BROWSER_EXAMPLES} />
  </Section>
)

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
