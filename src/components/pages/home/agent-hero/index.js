import Heading from 'components/elements/Heading'
import { HeroActions } from 'components/pages/home/hero/actions'
import { GlintHeading } from 'components/pages/home/hero/headline'
import { useHeroDemo } from 'components/pages/home/hero/use-hero-demo'
import Caption from 'components/patterns/Caption/Caption'
import { riseInStagger } from 'helpers/rise-in'
import { breakpoints, space, theme } from 'theme'
import React, { useState } from 'react'
import styled from 'styled-components'

import { ChatComposer } from './chat-composer'
import { Conversation } from './conversation'
import { ExampleList } from './example-list'
import { AGENT_CYCLE } from './examples'
import { useMicrolinkSwitch } from './use-microlink-switch'

const GUTTER_X = `clamp(${space[3]}, 4vw, 40px)`
const PADDING_BOTTOM = `clamp(${space[4]}, 5vw, ${space[5]})`
const CONTENT_MAX_WIDTH = '1240px'
const COPY_MAX_WIDTH = '600px'
const STACKED_COLUMNS = 'minmax(0, 1fr)'
const SPLIT_COLUMNS = 'minmax(0, 1fr) minmax(0, 600px)'
const SPLIT_ALIGN = ['center', 'center', 'center', 'left']
const SPLIT_MEDIA = `@media (min-width: ${breakpoints[2]})`
const CONTENT_BLOCKS = 2
const EXAMPLE_HOLD_MS = 10000

const Section = styled.section`
  -webkit-font-smoothing: antialiased;
  padding-right: ${GUTTER_X};
  padding-bottom: ${PADDING_BOTTOM};
  padding-left: ${GUTTER_X};
  ${theme({
    position: 'relative',
    fontFamily: 'sans',
    color: 'black'
  })};
`

const Content = styled.div`
  ${theme({
    position: 'relative',
    zIndex: 1,
    display: 'grid',
    gridTemplateColumns: [
      STACKED_COLUMNS,
      STACKED_COLUMNS,
      STACKED_COLUMNS,
      SPLIT_COLUMNS
    ],
    alignItems: 'center',
    columnGap: 5,
    maxWidth: CONTENT_MAX_WIDTH,
    mx: 'auto',
    pt: [4, 4, 5, 5]
  })};

  ${riseInStagger({ count: CONTENT_BLOCKS })}
`

const Copy = styled.div`
  ${theme({
    width: '100%',
    minWidth: 0,
    maxWidth: COPY_MAX_WIDTH,
    mx: ['auto', 'auto', 'auto', 0],
    textAlign: SPLIT_ALIGN
  })};

  ${SPLIT_MEDIA} {
    & > div {
      justify-content: flex-start;
    }
  }
`

const AgentHero = () => {
  const { sectionRef, req, composer } = useHeroDemo({
    cycle: AGENT_CYCLE,
    pauseMs: EXAMPLE_HOLD_MS,
    typePicks: true
  })
  const asked = req.D.prompt
  const [picked, setPicked] = useState(null)
  const selected = picked && picked.prompt === asked ? picked.key : null
  const { enabled, toggle } = useMicrolinkSwitch()

  return (
    <Section id='hero' ref={sectionRef}>
      <Content>
        <Copy>
          <Heading variant={null} css={theme({ textAlign: SPLIT_ALIGN })}>
            Let agents <br />
            <GlintHeading forwardedAs='span'>use the web</GlintHeading>
          </Heading>
          <Caption
            forwardedAs='p'
            css={theme({ pt: 3, textAlign: SPLIT_ALIGN })}
          >
            The web scraping API built for AI agents. Any URL, rendered in a
            real browser, returned as HTML, markdown, screenshots or PDFs.
          </Caption>
          <HeroActions />
          <ExampleList
            current={req.D}
            selected={selected}
            onPick={example => {
              setPicked({ key: example.key, prompt: example.prompt })
              composer.pickExample(example)
            }}
          />
        </Copy>
        <Conversation
          asked={asked}
          req={req}
          enabled={enabled}
          onToggle={toggle}
        >
          <ChatComposer
            {...composer}
            onPromptChange={text => {
              setPicked(null)
              composer.onPromptChange(text)
            }}
          />
        </Conversation>
      </Content>
    </Section>
  )
}

export default AgentHero
