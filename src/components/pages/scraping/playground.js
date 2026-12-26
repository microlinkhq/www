import React from 'react'
import { ToolPlayground } from 'components/patterns/ToolPlayground'

const TOOL_HREFS = ['/tools/image-extractor']

export const Playground = () => (
  <ToolPlayground toolHrefs={TOOL_HREFS} toolMaxWidth='none'>
    See one rule at work. The image extractor reads every image of a page and
    lets you download them, with no code and no login.
  </ToolPlayground>
)
