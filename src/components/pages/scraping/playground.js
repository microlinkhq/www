import React from 'react'
import { ToolPlayground } from 'components/patterns/ToolPlayground'

const TOOL_HREFS = ['/tools/image-extractor', '/tools/email-extractor']

export const Playground = () => (
  <ToolPlayground toolHrefs={TOOL_HREFS} toolMaxWidth='none'>
    See the rules at work, with no code and no login. One tool reads every image
    of a page, the other its emails and phone numbers.
  </ToolPlayground>
)
