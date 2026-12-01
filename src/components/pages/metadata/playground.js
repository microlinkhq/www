import React from 'react'
import { ToolPlayground } from 'components/patterns/ToolPlayground'
import { TOOLS as TOOL_CATALOG } from 'components/patterns/Tools/toolCatalog'

const PLAYGROUND_TOOL_PATHS = ['/tools/sharing-debugger']

const METADATA_TOOLS =
  TOOL_CATALOG.find(section => section.category === 'Metadata')?.tools ?? []

const PLAYGROUND_TOOLS = PLAYGROUND_TOOL_PATHS.flatMap(path => {
  const tool = METADATA_TOOLS.find(tool => tool.href === path)
  return tool ? [tool] : []
})

export const Playground = () => (
  <ToolPlayground tools={PLAYGROUND_TOOLS} toolMaxWidth='none'>
    Skip the setup. Our sharing debugger tool lets you paste any URL, see every
    extracted metadata field, and preview how link unfurls render on Facebook,
    X, LinkedIn, WhatsApp, and Slack in real time.
  </ToolPlayground>
)
