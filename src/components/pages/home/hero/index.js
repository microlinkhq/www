import Container from 'components/elements/Container'
import Caption from 'components/patterns/Caption/Caption'
import LineBreak from 'components/elements/LineBreak'
import Overlay from 'components/pages/home/overlay'
import { layout, timings, space, theme } from 'theme'
import React from 'react'
import styled from 'styled-components'

import { HeroComposer } from './composer'
import { HeroActions } from './actions'
import { HeroHeadline } from './headline'
import { fadeIn, reduceMotion } from './primitives'
import { riseIn } from 'helpers/rise-in'
import { ResultPanel } from './result-panel'
import { useHeroDemo } from './use-hero-demo'

const GUTTER_X = `clamp(${space[3]}, 4vw, 40px)`
const PADDING_BOTTOM = `clamp(${space[4]}, 5vw, ${space[5]})`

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

const Content = styled(Container)`
  ${theme({
    position: 'relative',
    zIndex: 1,
    maxWidth: '1080px',
    alignItems: 'center',
    textAlign: 'center',
    p: 0
  })};

  & > * {
    animation: ${riseIn} 440ms ${timings.short} 45ms both;
  }
  & > *:nth-child(2) {
    animation-delay: 90ms;
  }
  & > *:nth-child(3) {
    animation-delay: 135ms;
  }
  & > *:nth-child(4) {
    animation-delay: 180ms;
  }
  & > *:nth-child(5) {
    animation-delay: 225ms;
  }
  & > *:nth-child(6) {
    animation-delay: 270ms;
  }
  & > *:nth-child(7) {
    animation-delay: 315ms;
  }

  ${reduceMotion} {
    & > * {
      animation-name: ${fadeIn};
    }
  }
`

const Hero = () => {
  const { sectionRef, tab, setTab, req, stale, composer } = useHeroDemo()

  return (
    <Section id='hero' ref={sectionRef}>
      <Overlay start='60%' />
      <Content>
        <HeroHeadline />

        <Caption
          forwardedAs='p'
          css={theme({
            pt: 3,
            maxWidth: layout.large,
            mx: 'auto'
          })}
        >
          The web scraping API built for AI agents.{' '}
          <LineBreak breakpoints={[2, 3]} />
          Any URL, rendered in a real browser,{' '}
          <LineBreak breakpoints={[2, 3]} />
          returned as HTML, markdown, screenshots or PDFs.
        </Caption>

        <HeroActions />

        <ResultPanel tab={tab} setTab={setTab} req={req} stale={stale}>
          <HeroComposer {...composer} />
        </ResultPanel>
      </Content>
    </Section>
  )
}

export default Hero
