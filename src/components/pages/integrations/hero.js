import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Caption from 'components/patterns/Caption/Caption'
import { riseInStagger } from 'helpers/rise-in'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { ConnectCard } from './connect-card'

export const HERO_BLOCKS = 3

const Content = styled(Flex)`
  ${riseInStagger({ count: HERO_BLOCKS })}
`

export const Hero = () => (
  <Content
    as='section'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      px: [2, 2, 4, 4],
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <Heading
      css={theme({
        mt: [3, 3, 0, 0],
        maxWidth: layout.normal,
        textAlign: 'center'
      })}
    >
      The MCP connector for the live web
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({ pt: [2, 2, 3, 3], maxWidth: layout.normal })}
    >
      Screenshots, Markdown, PDFs and web search for Claude, ChatGPT or any AI
      agent.
    </Caption>
    <Box
      css={theme({
        display: 'flex',
        justifyContent: 'center',
        mt: [4, 4, 4, 4],
        width: '100%'
      })}
    >
      <ConnectCard />
    </Box>
  </Content>
)
