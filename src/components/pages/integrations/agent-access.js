import React from 'react'

import Box from 'components/elements/Box'
import Button from 'components/elements/Button/Button'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import ArrowLink from 'components/patterns/ArrowLink'
import { SETUP_PROMPT } from 'helpers/agent-setup'
import { HUB_COPY } from 'helpers/integrations-manifest'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { AgentLogos } from './agent-logos'
import { AgentSteps } from './agent-steps'
import { useCopyField } from './copy-field'
import { McpCard } from './mcp-card'
import { trackSetupPromptCopy } from './shared'

export const MCP_DOCS_PATH = '/docs/api/getting-started/mcp'
export const MCP_LOCAL_DOCS_PATH = `${MCP_DOCS_PATH}#run-it-locally`

const CopyPromptButton = () => {
  const [copied, copy] = useCopyField({
    value: SETUP_PROMPT,
    onCopy: trackSetupPromptCopy
  })
  return (
    <>
      <Button onClick={copy}>{copied ? 'Copied' : 'Copy agent prompt'}</Button>
      <span role='status' aria-live='polite' css={visuallyHiddenCss}>
        {copied ? 'Copied the setup prompt' : ''}
      </span>
    </>
  )
}

export const AgentAccess = () => (
  <Container
    as='section'
    id='mcp'
    css={theme({
      alignItems: 'center',
      maxWidth: layout.large,
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 4, 4]
    })}
  >
    <Subhead>Bring the web to any AI agent</Subhead>
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', 'repeat(2, minmax(0, 1fr))'],
        gap: [3, 3, 4, 4],
        width: '100%',
        mt: 5
      })}
    >
      <McpCard
        tone='light'
        title='Microlink MCP for your agent'
        description='Give Claude Code, Codex or Cursor the live web, and run it from where you already code.'
        actions={
          <>
            <CopyPromptButton />
            <ArrowLink href={MCP_DOCS_PATH}>Read the docs</ArrowLink>
          </>
        }
        footerLabel='Works with'
      >
        <AgentLogos />
      </McpCard>
      <McpCard
        tone='dark'
        title='Microlink MCP for your product'
        description='Run the server with your API key to offer the same web tools inside your own agent, script or CI.'
        actions={
          <Button as={Link} href={MCP_LOCAL_DOCS_PATH}>
            Read the docs
          </Button>
        }
        footerLabel='Built for'
      >
        <Text css={theme({ m: 0, mt: 2, color: 'white' })}>
          Developers and platforms
        </Text>
      </McpCard>
    </Box>
    <Box
      as='details'
      id='for-agents'
      css={theme({ mt: 4, width: '100%', textAlign: 'center' })}
    >
      <Text
        as='summary'
        css={theme({
          fontSize: 1,
          color: 'black60',
          cursor: 'pointer',
          lineHeight: 3
        })}
      >
        For AI agents: the steps your agent follows when you paste the prompt
      </Text>
      <AgentSteps copy={HUB_COPY} />
    </Box>
  </Container>
)
