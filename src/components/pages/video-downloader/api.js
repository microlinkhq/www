import React from 'react'
import { ToolApi } from 'components/patterns/Tools/ToolApi'
import { EXAMPLES } from './shared'

const API_EXAMPLE = EXAMPLES.at(-1)

export const VideoApi = () => (
  <ToolApi
    title='Video downloader API'
    titlePx={null}
    caption={
      <>
        This page is one API call. Send a link with <b>video</b> enabled and get
        back the file URL, size, duration and dimensions as JSON.
      </>
    }
    mqlCode={{ url: API_EXAMPLE.url, video: true }}
    docsHref='/docs/api/parameters/video'
  />
)
