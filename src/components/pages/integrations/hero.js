import React from 'react'
import styled from 'styled-components'

import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Caption from 'components/patterns/Caption/Caption'
import { riseInStagger } from 'helpers/rise-in'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { ConnectCard } from './connect-card'
import { HeroBackdrop } from './hero-backdrop'

export const HERO_BLOCKS = 3

const Content = styled(Flex)`
  ${riseInStagger({ count: HERO_BLOCKS })}
`

const Accent = styled(Heading)`
  ${theme({ fontSize: 'inherit' })}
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
      variant={null}
      css={theme({
        mt: [3, 3, 0, 0],
        maxWidth: layout.large,
        textAlign: 'center'
      })}
    >
      Connect your agent <Accent forwardedAs='span'>to the web</Accent>
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({ pt: [2, 2, 3, 3], maxWidth: layout.normal })}
    >
      Microlink is the MCP connector that gives Claude, ChatGPT and any AI agent
      access to live web pages. Any public URL, returned as Markdown,
      screenshots, PDFs or data.
    </Caption>
    <HeroBackdrop css={theme({ mt: [4, 4, 4, 4] })}>
      <ConnectCard />
    </HeroBackdrop>
  </Content>
)
