import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { MCP_SERVER_URL } from 'helpers/agent-setup'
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

const ClientSteps = ({ client, named }) => (
  <>
    {named && <strong>{client.label}: </strong>}
    {client.agent.map((line, index) => (
      <React.Fragment key={index}>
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
        <ClientSteps client={clients[0]} />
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
            <ClientSteps client={client} named />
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

export const AgentInstructions = ({ clients }) => (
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
      Someone asked you to set up Microlink. It gives you tools to screenshot,
      read and extract data from any web page. It runs as a remote MCP server at{' '}
      <code>{MCP_SERVER_URL}</code> and signs in with OAuth, so never ask for an
      API key.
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
  </Container>
)
