import React from 'react'
import { layout, theme } from 'theme'

import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import {
  Section,
  SectionHeader,
  StoryCard,
  StoryCardGrid
} from 'components/patterns/ProductStory'

const SEARCH_API_KINDS = [
  {
    title: 'SERP API',
    description:
      'Returns the results page of a search engine as data: the results in order, the knowledge panel and the related questions. Use it for rank tracking, keyword research, or any job that needs to know what a person sees on that engine.'
  },
  {
    title: 'Web search API',
    description:
      'Returns results ready for an app or an agent, often with the text of each page. Many search their own index, so the order is not the one of a known search engine. Use it to ground answers in sources, when the content matters more than the position.'
  }
]

const ComparisonSection = () => (
  <Section id='serp-api-vs-web-search-api'>
    <SectionHeader
      title='SERP API vs. web search API'
      caption='Both answer a query with links. They differ in what comes with them.'
    />
    <StoryCardGrid $columns={2}>
      {SEARCH_API_KINDS.map(kind => (
        <StoryCard key={kind.title} {...kind} />
      ))}
    </StoryCardGrid>
    <Text
      as='p'
      css={theme({
        m: 0,
        pt: [4, 4, 5, 5],
        mx: 'auto',
        maxWidth: layout.normal,
        textAlign: 'center',
        textWrap: 'pretty'
      })}
    >
      Microlink Search is a SERP API that can also read the pages. It returns
      Google results as JSON, and{' '}
      <Link href='/docs/guides/search/content-expansion'>
        gets the Markdown of a result
      </Link>{' '}
      when you ask for it. If you need another search engine, or an index
      separate from Google, choose an API built for that.
    </Text>
  </Section>
)

export default ComparisonSection
