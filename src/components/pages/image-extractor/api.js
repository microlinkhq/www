import React from 'react'
import { Link } from 'components/elements/Link'
import { ToolApi } from 'components/patterns/Tools/ToolApi'
import { IMAGES_QUERY } from 'helpers/image-extractor'
import { EXAMPLES } from './shared'

export const ImagesApi = () => (
  <ToolApi
    title='Image extractor API'
    height={220}
    caption={
      <>
        This page is one call to the{' '}
        <Link href='/features/scraping'>web scraping API</Link>. One rule reads
        every image, and the answer has each URL with its dimensions, format and
        size as JSON.
      </>
    }
    mqlCode={{ url: EXAMPLES[0].url, ...IMAGES_QUERY }}
    docsHref='/docs/api/parameters/data'
  />
)
