import React from 'react'
import { AlternativeRaceHero } from 'components/patterns/ProductStory/alternative-race-hero'
import {
  COMPETITOR_PRICE,
  MICROLINK_REQUESTS,
  COMPETITOR_RENDERS,
  SPEED,
  BENCHMARK_DATA,
  SERVICE_COLORS
} from './shared'

export const Hero = () => (
  <AlternativeRaceHero
    slug='urlbox'
    competitor='Urlbox'
    headline={'for better cost per\u00a0render'}
    caption={
      <>
        For the same ${COMPETITOR_PRICE}, Microlink gives you{' '}
        {MICROLINK_REQUESTS}&nbsp;requests against {COMPETITOR_RENDERS} on
        Urlbox Hi&#8209;Fi, and is {SPEED.averageRatio}&times; faster on average
        in our&nbsp;benchmark.
      </>
    }
    benchmarkData={BENCHMARK_DATA}
    serviceColors={SERVICE_COLORS}
  />
)
