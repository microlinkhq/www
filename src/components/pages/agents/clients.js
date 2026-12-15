import React from 'react'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import Caption from 'components/patterns/Caption/Caption'
import { CONNECT_GROUPS } from 'components/pages/home/hero/connect-options'
import { MCP_SERVER_URL } from 'helpers/agent-setup'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { ClientCard } from './client-card'

const GROUP_TITLES = { chat: 'AI chat apps', coding: 'Coding agents' }

const ClientGroup = ({ group }) => (
  <Box
    as='section'
    aria-labelledby={`clients-${group.value}`}
    css={theme({ width: '100%', mt: 5 })}
  >
    <Caps
      as='h3'
      id={`clients-${group.value}`}
      css={theme({ m: 0, mb: 3, color: 'black60', textAlign: 'left' })}
    >
      {GROUP_TITLES[group.value]}
    </Caps>
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', 'repeat(2, 1fr)'],
        gap: 3
      })}
    >
      {group.clients.map(client => (
        <ClientCard key={client.id} client={client} />
      ))}
    </Box>
  </Box>
)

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
    <Subhead>Pick your client</Subhead>
    <Caption css={theme({ pt: [3, 3, 4, 4], maxWidth: layout.small })}>
      Every client connects the same server and asks you to sign in once.
    </Caption>
    {CONNECT_GROUPS.map(group => (
      <ClientGroup key={group.value} group={group} />
    ))}
    <Text
      css={theme({
        mt: 5,
        maxWidth: layout.normal,
        fontSize: 1,
        color: 'black60',
        textAlign: 'center'
      })}
    >
      Another MCP client? Add <code>{MCP_SERVER_URL}</code> as a remote server.
      Clients that only run local servers use the{' '}
      <Link href='/docs/api/getting-started/mcp'>@microlink/mcp</Link> package.
    </Text>
  </Container>
)
