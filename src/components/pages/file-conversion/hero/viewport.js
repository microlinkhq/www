import React from 'react'
import { ResultView } from './result-view'
import { HeroViewport } from 'components/patterns/BrowserHero/viewport'

const surfaceOf = format => (format === 'pdf' ? 'gray0' : 'white')

export const Viewport = ({ result, ...frame }) => {
  return (
    <HeroViewport
      {...frame}
      scrollStyle={{ pb: '72px', bg: surfaceOf(result.format) }}
      scrollProps={{
        'aria-label': `Converted ${result.format} of ${result.url}`,
        role: 'region'
      }}
    >
      <ResultView result={result} />
    </HeroViewport>
  )
}
