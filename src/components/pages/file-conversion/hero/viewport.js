import React from 'react'
import { ResultView } from './result-view'
import { HeroViewport } from 'components/patterns/BrowserHero/viewport'

const surfaceOf = format => (format === 'pdf' ? 'gray0' : 'white')

export const Viewport = ({ result, ...frame }) => (
  <HeroViewport
    {...frame}
    scrollStyle={{ pb: '72px', bg: surfaceOf(result.format) }}
    label={`Converted ${result.format} of ${result.url}`}
  >
    <ResultView result={result} />
  </HeroViewport>
)
