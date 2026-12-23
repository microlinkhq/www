import React from 'react'
import { AlternativeRaceHero } from 'components/patterns/ProductStory/alternative-race-hero'
import {
  VOLUME_ADVANTAGE_PCT,
  PRICE_REDUCTION_PCT,
  BENCHMARK_DATA,
  SERVICE_COLORS
} from './shared'

export const Hero = () => (
  <AlternativeRaceHero
    slug='screenshotlayer'
    competitor='Screenshotlayer'
    headline={'for more\u00a0volume'}
    breaksOnDesktopOnly
    caption={
      <>
        Microlink gives you {VOLUME_ADVANTAGE_PCT}% more monthly volume than
        Screenshotlayer for {PRICE_REDUCTION_PCT}% less, with no rate limit on
        paid&nbsp;plans.
      </>
    }
    benchmarkData={BENCHMARK_DATA}
    serviceColors={SERVICE_COLORS}
  />
)
