import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import Caption from 'components/patterns/Caption/Caption'
import { AGENT_CLIENTS } from 'helpers/agent-clients'
import { MCP_SERVER_URL, SETUP_PROMPT } from 'helpers/agent-setup'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { ClientCard } from './client-card'

export const Clients = () => (
  <Container
    as='section'
    id='clients'
    css={theme({
      alignItems: 'center',
      maxWidth: layout.normal,
      py: SECTION_VERTICAL_SPACING,
      px: 4
    })}
  >
    <Subhead>Pick your AI chat</Subhead>
    <Caption css={theme({ pt: [3, 3, 4, 4], maxWidth: layout.small })}>
      Each page has the prompt to paste into your AI chat and the steps it
      follows from there.
    </Caption>
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', 'repeat(2, 1fr)'],
        gap: 3,
        width: '100%',
        mt: 5
      })}
    >
      {AGENT_CLIENTS.map(client => (
        <ClientCard key={client.id} client={client} />
      ))}
    </Box>
    <Text
      css={theme({
        mt: 5,
        maxWidth: layout.normal,
        fontSize: 1,
        color: 'black60',
        textAlign: 'center'
      })}
    >
      Another agent? Paste <code>{SETUP_PROMPT}</code> and it works out the
      rest, or add <code>{MCP_SERVER_URL}</code> as a remote MCP server. Clients
      that only run local servers use the{' '}
      <Link href='/docs/api/getting-started/mcp'>@microlink/mcp</Link> package.
    </Text>
  </Container>
)
