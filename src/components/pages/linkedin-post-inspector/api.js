import React from 'react'
import { ToolApi } from 'components/patterns/Tools/ToolApi'

export const ApiSection = () => (
  <ToolApi
    title='Check og tags from your code'
    caption={
      <>
        This page is one API call. Each <b>data</b> rule reads one meta tag, and{' '}
        <b>type: image</b> returns the size of og:image too, so a CI job can
        catch a missing tag before the link goes out on LinkedIn.
      </>
    }
    mqlCode={{
      url: 'https://stripe.com',
      data: {
        ogTitle: { selector: 'meta[property="og:title"]', attr: 'content' },
        ogImage: {
          selector: 'meta[property="og:image"]',
          attr: 'content',
          type: 'image'
        }
      }
    }}
    docsHref='/docs/api/parameters/data'
    height={260}
  />
)
