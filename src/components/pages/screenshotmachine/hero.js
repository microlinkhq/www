import React from 'react'
import { AlternativeRaceHero } from 'components/patterns/ProductStory/alternative-race-hero'
import { SPEED, BENCHMARK_DATA, SERVICE_COLORS } from './shared'

export const Hero = () => (
  <AlternativeRaceHero
    slug='screenshotmachine'
    competitor='Screenshot Machine'
    headline={'for the whole browser\u00a0API'}
    breaksOnDesktopOnly
    caption={
      <>
        One API for apps and AI agents: screenshots {SPEED.averageRatio}&times;
        faster on average than Screenshot&nbsp;Machine, plus metadata, link
        previews, and remote&nbsp;JS.
      </>
    }
    benchmarkData={BENCHMARK_DATA}
    serviceColors={SERVICE_COLORS}
  />
)
