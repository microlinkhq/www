import React from 'react'
import { Link } from 'components/elements/Link'
import { ToolApi } from 'components/patterns/Tools/ToolApi'

export const SitemapApi = () => (
  <ToolApi
    title='Sitemap API'
    height={180}
    caption={
      <>
        This page is one call to the <Link href='/api'>Microlink API</Link>.
        List the pages of a website from your own code, up to 50,000 in each
        answer.
      </>
    }
    mqlCode={{
      url: 'https://microlink.io',
      sitemap: { include: '/blog/*' }
    }}
    docsHref='/docs/api/parameters/sitemap'
  />
)
