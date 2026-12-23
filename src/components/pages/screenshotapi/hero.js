import React from 'react'
import { AlternativeRaceHero } from 'components/patterns/ProductStory/alternative-race-hero'
import { SPEED, BENCHMARK_DATA, SERVICE_COLORS } from './shared'

export const Hero = () => (
  <AlternativeRaceHero
    slug='screenshotapi'
    competitor='ScreenshotAPI'
    headline={'for link\u00a0previews and\u00a0metadata'}
    breaksOnDesktopOnly
    caption={
      <>
        Screenshots {SPEED.averageRatio}&times; faster on average than
        ScreenshotAPI in our benchmark, plus metadata, link previews, and remote
        JS under the same&nbsp;key.
      </>
    }
    benchmarkData={BENCHMARK_DATA}
    serviceColors={SERVICE_COLORS}
  />
)
