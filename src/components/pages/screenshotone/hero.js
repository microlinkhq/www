import React from 'react'
import { AlternativeRaceHero } from 'components/patterns/ProductStory/alternative-race-hero'
import { SPEED, BENCHMARK_DATA, SERVICE_COLORS } from './shared'

export const Hero = () => (
  <AlternativeRaceHero
    slug='screenshotone'
    competitor='ScreenshotOne'
    headline={'for faster cold\u00a0starts'}
    breaksOnDesktopOnly
    caption={
      <>
        Screenshots {SPEED.averageRatio}&times; faster on average than
        ScreenshotOne in our benchmark, plus PDFs and metadata from
        one&nbsp;API.
      </>
    }
    benchmarkData={BENCHMARK_DATA}
    serviceColors={SERVICE_COLORS}
  />
)
