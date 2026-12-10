export const USER_AGENT_TYPES = [
  { value: 'user', label: 'User' },
  { value: 'ai', label: 'AI' },
  { value: 'crawler', label: 'Crawler' }
]

const DEFAULT_USER_AGENT_TYPE = USER_AGENT_TYPES[0].value

export const userAgentTypeOf = requested =>
  USER_AGENT_TYPES.some(({ value }) => value === requested)
    ? requested
    : DEFAULT_USER_AGENT_TYPE
