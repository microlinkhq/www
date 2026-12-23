import React from 'react'
import { Link } from 'components/elements/Link'
import { ToolApi } from 'components/patterns/Tools/ToolApi'
import { embedUrlOf } from 'helpers/tweet-screenshot'
import { USE_CASE_PATH } from './shared'

const EXAMPLE_POST_ID = '2113776971603689874'

export const ScreenshotApi = () => (
  <ToolApi
    title='Tweet screenshots from your code'
    caption={
      <>
        This page is one API call. Send the embed URL of a post with{' '}
        <b>screenshot.element</b> set to <b>article</b> and get back the URL of
        the PNG. The guide to{' '}
        <Link href={USE_CASE_PATH}>screenshot tweets automatically</Link> covers
        dark mode, pixel density and deleted posts.
      </>
    }
    mqlCode={{
      url: embedUrlOf(EXAMPLE_POST_ID, 'dark'),
      screenshot: { element: 'article' },
      meta: false
    }}
    docsHref={USE_CASE_PATH}
    docsLabel='Read the guide'
    height={160}
  />
)
