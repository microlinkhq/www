import React from 'react'
import { AlternativeRaceHero } from 'components/patterns/ProductStory/alternative-race-hero'
import {
  COMPETITOR_RATE_LIMIT,
  SPEED,
  BENCHMARK_DATA,
  SERVICE_COLORS
} from './shared'

export const Hero = () => (
  <AlternativeRaceHero
    slug='screenshotlayer'
    competitor='Screenshotlayer'
    headline={'for more\u00a0throughput'}
    breaksOnDesktopOnly
    caption={
      <>
        Microlink has no per-minute rate limit on paid plans, against{' '}
        {COMPETITOR_RATE_LIMIT} requests a minute on Screenshotlayer
        Professional, and was {SPEED.averageRatio}&times; faster on average in
        our&nbsp;benchmark.
      </>
    }
    benchmarkData={BENCHMARK_DATA}
    serviceColors={SERVICE_COLORS}
  />
)
