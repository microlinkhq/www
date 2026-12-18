import React, { useMemo } from 'react'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { tabNeedsResponse } from 'helpers/browser-tabs'
import { useReferrerPolicy } from 'components/hook/use-referrer-policy'
import { HeroWindow } from 'components/patterns/BrowserHero/HeroWindow'
import { BrowserHero } from 'components/patterns/BrowserHero/BrowserHero'
import { useHeroState } from 'components/patterns/BrowserHero/use-hero-state'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import {
  MEDIA_TOGGLES,
  mediaPrompt,
  mediaQuery,
  selectedKinds
} from './media-options'
import { HERO } from '../shared'
import SAVED_VIDEO from './saved-video.json'
import { SAVED_RESULTS, mediaSnippets, useFetchMedia } from './use-fetch-media'
import { Viewport } from './viewport'

const DEFAULT_HISTORY = [
  ...SAVED_RESULTS.map(saved => saved.url),
  'https://www.youtube.com/watch?v=9P6rdqiybaw',
  'https://open.spotify.com/track/1W2919zs8SBCLTrOB1ftQT'
]

export const Hero = () => {
  useReferrerPolicy('no-referrer')
  const hero = useHeroState(SAVED_VIDEO)
  const { result, isLoading, nerdStats, request } = hero

  const [options, handleToggle] = useOptionToggles({
    toggles: MEDIA_TOGGLES,
    product: 'media',
    onChange: nextOptions =>
      fetchMedia(browser.currentUrl, {
        options: nextOptions,
        needsResponseDetails: tabNeedsResponse(browser.details.activeTab)
      })
  })

  const fetchMedia = useFetchMedia({ ...request, options })

  const browser = useBrowserNavigation({
    firstUrl: SAVED_VIDEO.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchMedia,
    hasNerdStats: Boolean(nerdStats?.stats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => mediaSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const prompt = mediaPrompt(browser.currentUrl, options)
  const apiUrl = `https://api.microlink.io?${mediaQuery(
    browser.currentUrl,
    options
  )}`

  return (
    <BrowserHero intro={HERO}>
      <HeroWindow
        browser={browser}
        hero={hero}
        apiUrl={apiUrl}
        snippets={snippets}
        prompt={prompt}
      >
        {frame => (
          <Viewport {...frame} result={result} kinds={selectedKinds(options)} />
        )}
      </HeroWindow>
      <OptionToggles
        label='Media options'
        toggles={MEDIA_TOGGLES}
        values={options}
        onToggle={handleToggle}
      />
    </BrowserHero>
  )
}
