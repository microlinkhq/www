import React from 'react'
import styled from 'styled-components'
import { breakpoints, shadows, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import RaceContainer from 'components/patterns/RaceContainer/RaceContainer'

import { AlternativeDemoHero } from './alternative-demo-hero'

const RaceHero = styled(Box)`
  width: 100%;
  max-width: 960px;

  ${theme({
    borderRadius: 4,
    bg: 'white',
    p: [3, 3, 4, 4],
    boxShadow: `${shadows[4]}`
  })}

  & > div {
    min-height: 220px;

    @media (max-width: ${breakpoints[0]}) {
      min-height: 190px;
    }
  }
`

export const AlternativeRaceHero = ({
  benchmarkData,
  serviceColors,
  ...hero
}) => (
  <AlternativeDemoHero
    secondaryHref='/screenshot'
    secondaryLabel='Explore the Screenshot API'
    {...hero}
  >
    <Flex
      css={theme({
        width: '100%',
        justifyContent: 'center',
        pt: [4, 4, 5, 5]
      })}
    >
      <RaceHero
        aria-label={`Live benchmark race: Microlink vs ${hero.competitor} screenshot speed`}
      >
        <RaceContainer
          benchmarkData={benchmarkData}
          serviceColors={serviceColors}
          highlightKey='microlink'
          flat
          compact
        />
      </RaceHero>
    </Flex>
  </AlternativeDemoHero>
)
