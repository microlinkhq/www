import React from 'react'
import { ToolPlayground } from 'components/patterns/ToolPlayground'

const TOOL_HREFS = ['/tools/sharing-debugger']

export const Playground = () => (
  <ToolPlayground toolHrefs={TOOL_HREFS} toolMaxWidth='none'>
    Skip the setup. Our sharing debugger tool lets you paste any URL, see every
    extracted metadata field, and preview how link unfurls render on Facebook,
    X, LinkedIn, WhatsApp, and Slack in real time.
  </ToolPlayground>
)
