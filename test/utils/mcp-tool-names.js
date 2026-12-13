const TOOL_DEFINITION = /name: '(microlink_\w+)'/g

export const uniqueMatches = (content, pattern) =>
  [...new Set(Array.from(content.matchAll(pattern), ([, name]) => name))].sort()

export const mcpToolNames = source => uniqueMatches(source, TOOL_DEFINITION)
