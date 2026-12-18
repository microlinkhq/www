import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import { AGENT_CLIENTS } from 'helpers/agent-clients'
import { riseInStagger } from 'helpers/rise-in'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { colors, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { ClientCard, ToolCard } from './client-card'
import { DEVELOPER_TOOLS } from './developer-tools'
import { HERO_BLOCKS } from './hero'

const Band = styled(Box)`
  ${theme({
    bg: 'pinky',
    py: SECTION_VERTICAL_SPACING,
    borderTop: 1,
    borderTopColor: 'black05',
    borderBottom: 1,
    borderBottomColor: 'black05'
  })};
  background-image: radial-gradient(${colors.black10} 1px, transparent 0);
  background-size: 24px 24px;
`

const GRID_MAX_WIDTH = '1200px'

const HiddenTitle = styled.h2(visuallyHiddenCss)

const CARD_COUNT = AGENT_CLIENTS.length + DEVELOPER_TOOLS.length
const CARD_FIRST_BEAT = HERO_BLOCKS + 1

const Grid = styled(Box)`
  ${theme({
    display: 'grid',
    gridTemplateColumns: [
      'repeat(2, minmax(0, 1fr))',
      'repeat(2, minmax(0, 1fr))',
      'repeat(2, minmax(0, 1fr))',
      'repeat(4, minmax(0, 1fr))'
    ],
    gap: [2, 2, 3, 3],
    width: '100%'
  })};
  ${riseInStagger({ count: CARD_COUNT, start: CARD_FIRST_BEAT })}
`

export const Clients = () => (
  <Band as='section' id='clients' aria-labelledby='clients-title'>
    <Container
      css={theme({
        pt: 0,
        alignItems: 'center',
        maxWidth: GRID_MAX_WIDTH,
        px: [3, 3, 4, 4]
      })}
    >
      <HiddenTitle id='clients-title'>
        MCP connectors for Claude, ChatGPT and other AI apps
      </HiddenTitle>
      <Grid>
        {AGENT_CLIENTS.map(client => (
          <ClientCard key={client.id} client={client} />
        ))}
        {DEVELOPER_TOOLS.map(tool => (
          <ToolCard key={tool.id} tool={tool} />
        ))}
      </Grid>
    </Container>
  </Band>
)
