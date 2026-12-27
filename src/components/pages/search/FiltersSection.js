import React from 'react'

import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import { Link } from 'components/elements/Link'
import {
  Section,
  SectionHeader,
  SectionNote
} from 'components/patterns/ProductStory'
import { SideBySide } from 'components/patterns/RequestExample/side-by-side'

import { FILTERED_SEARCH, FILTERED_SEARCH_CODE } from './filtered-search'

const FiltersSection = () => (
  <Section id='dates-and-sites'>
    <SectionHeader
      title='Search by dates and sites'
      caption='Set the first and last day, and the sites to search in or leave out. This search gets what GitHub and Hacker News published about web scraping in November 2026.'
    />
    <SideBySide>
      <CodeEditor autoHeight language='js' title='search.js'>
        {FILTERED_SEARCH_CODE}
      </CodeEditor>
      <CodeEditor autoHeight language='json' title='The first two results'>
        {JSON.stringify(FILTERED_SEARCH.results, null, 2)}
      </CodeEditor>
    </SideBySide>
    <SectionNote>
      Dates work on web, news, video and image searches. Sites work on web,
      video and image searches.{' '}
      <Link href='/docs/guides/search/filters'>
        Read how to filter a search
      </Link>
      .
    </SectionNote>
  </Section>
)

export default FiltersSection
