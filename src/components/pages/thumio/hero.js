import React from 'react'
import { AlternativeRaceHero } from 'components/patterns/ProductStory/alternative-race-hero'
import { SPEED, BENCHMARK_DATA, SERVICE_COLORS } from './shared'

export const Hero = () => (
  <AlternativeRaceHero
    slug='thumio'
    competitor='Thum.io'
    headline={'for fully\u00a0loaded\u00a0pages'}
    caption={
      <>
        Thum.io streams preview thumbnails. Microlink returns fully loaded
        screenshots, PDFs, and metadata, {SPEED.averageRatio}&times; faster on
        average in our&nbsp;benchmark.
      </>
    }
    benchmarkData={BENCHMARK_DATA}
    serviceColors={SERVICE_COLORS}
  />
)
