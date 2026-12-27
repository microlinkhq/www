import React from 'react'

import { Link } from 'components/elements/Link'
import {
  Section,
  SectionHeader,
  SectionNote
} from 'components/patterns/ProductStory'
import { RequestAndResponse } from 'components/patterns/RequestExample'

import { FILTERED_SEARCH } from './filtered-search'

const FiltersSection = () => (
  <Section id='dates-and-sites'>
    <SectionHeader
      title='Search by dates and sites'
      caption='Set the first and last day, and the sites to search in or leave out. This request gets what GitHub and Hacker News published about web scraping in November 2026.'
    />
    <RequestAndResponse {...FILTERED_SEARCH} />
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
