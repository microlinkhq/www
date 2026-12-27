import React from 'react'
import { ToolPlayground } from 'components/patterns/ToolPlayground'

const TOOL_HREFS = [
  '/tools/image-extractor',
  '/tools/email-extractor',
  '/tools/phone-number-extractor'
]

export const Playground = () => (
  <ToolPlayground toolHrefs={TOOL_HREFS} toolMaxWidth='none'>
    See the rules at work, with no code and no login. Each tool reads one thing
    from a page: its images, its emails or its phone numbers.
  </ToolPlayground>
)
