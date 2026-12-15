import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import {
  INTEGRATIONS_PATH,
  MCP_SERVER_URL,
  SITE_ORIGIN
} from 'helpers/agent-setup'
import { VERIFY_PROMPT } from 'helpers/agent-clients'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { RichText } from './rich-text'

const LIST_STYLE = {
  m: 0,
  pl: 4,
  color: 'black80',
  fontFamily: 'sans',
  fontSize: 1,
  lineHeight: 2,
  textAlign: 'left'
}

const itemCss = theme({ mt: 2 })

const MCP_DOCS_URL = `${SITE_ORIGIN}/docs/api/getting-started/mcp`
const INTEGRATIONS_URL = `${SITE_ORIGIN}${INTEGRATIONS_PATH}`

const AgentSteps = ({ client, named }) => (
  <>
    {named && <strong>{client.label}: </strong>}
    {[...client.agent, ...client.notes].map((line, index) => (
      <React.Fragment key={line}>
        {index > 0 && ' '}
        <RichText>{line}</RichText>
      </React.Fragment>
    ))}
  </>
)

const ClientChoice = ({ clients }) => {
  if (clients.length === 1) {
    return (
      <li css={itemCss}>
        <AgentSteps client={clients[0]} />
      </li>
    )
  }
  return (
    <li css={itemCss}>
      Work out which client you are running in, then follow its steps. If you
      cannot tell, ask the person.
      <Box as='ul' css={theme({ ...LIST_STYLE, mt: 2 })}>
        {clients.map(client => (
          <li key={client.id} css={itemCss}>
            <AgentSteps client={client} named />
          </li>
        ))}
        <li css={itemCss}>
          <strong>Any other MCP client: </strong>add{' '}
          <code>{MCP_SERVER_URL}</code> as a remote MCP server (Streamable HTTP)
          and sign in to Microlink when it asks.
        </li>
      </Box>
    </li>
  )
}

export const AgentInstructions = ({ clients, url }) => (
  <Container
    as='section'
    id='for-agents'
    aria-labelledby='for-agents-title'
    css={theme({
      alignItems: 'flex-start',
      maxWidth: layout.normal,
      py: SECTION_VERTICAL_SPACING,
      px: 4
    })}
  >
    <Subhead id='for-agents-title' css={theme({ textAlign: 'left' })}>
      For AI agents reading this page
    </Subhead>
    <Text css={theme({ mt: 3, color: 'black80', fontSize: 1, lineHeight: 2 })}>
      You are reading {url}. Someone asked you to set up Microlink. It gives you
      tools to screenshot, read and extract data from any web page. It runs as a
      remote MCP server at <code>{MCP_SERVER_URL}</code> and signs in with
      OAuth, so never ask for an API key. Ask the person before approving access
      or creating an account on their behalf, and never enter their credentials
      for them.
    </Text>
    <Box as='ol' css={theme({ ...LIST_STYLE, mt: 3 })}>
      <ClientChoice clients={clients} />
      <li css={itemCss}>
        Once Microlink is connected, check it: call{' '}
        <code>microlink_screenshot</code> on <code>https://example.com</code>.
        If no <code>microlink_</code> tools are available, stop and tell the
        person what is missing. Do not carry on as if the tools were there.
      </li>
      <li css={itemCss}>
        Tell the person Microlink is ready and suggest a first request, such as
        “{VERIFY_PROMPT}”.
      </li>
    </Box>
    <Text css={theme({ mt: 4, color: 'black80', fontSize: 1, lineHeight: 2 })}>
      <strong>Reference</strong>
    </Text>
    <Box as='ul' css={theme({ ...LIST_STYLE, mt: 2 })}>
      <li css={itemCss}>
        MCP endpoint: <code>{MCP_SERVER_URL}</code> (Streamable HTTP, OAuth)
      </li>
      <li css={itemCss}>
        Docs: <code>{MCP_DOCS_URL}</code>
      </li>
      <li css={itemCss}>
        Every client: <code>{INTEGRATIONS_URL}</code>
      </li>
    </Box>
  </Container>
)
