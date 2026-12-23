import React from 'react'
import { AlternativeRaceHero } from 'components/patterns/ProductStory/alternative-race-hero'
import { SPEED, PRICING_FACTS, BENCHMARK_DATA, SERVICE_COLORS } from './shared'

export const Hero = () => (
  <AlternativeRaceHero
    slug='apiflash'
    competitor='ApiFlash'
    headline={'for production\u00a0use'}
    caption={
      <>
        Microlink is {SPEED.averageRatio}&times; faster on average than ApiFlash
        in our benchmark, with {PRICING_FACTS.volumeRatio}&times; the monthly
        volume and built&#8209;in antibot&nbsp;handling.
      </>
    }
    benchmarkData={BENCHMARK_DATA}
    serviceColors={SERVICE_COLORS}
  />
)
