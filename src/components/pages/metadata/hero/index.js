import React, { useMemo } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { HeroWindow } from 'components/patterns/BrowserHero/HeroWindow'
import { useHeroState } from 'components/patterns/BrowserHero/use-hero-state'
import { DemoBox } from 'components/patterns/BrowserHero/DemoBox'
import { HeroFrame } from 'components/patterns/BrowserHero/HeroFrame'
import { FIRST_URL } from '../shared'
import { SAVED_METADATA } from 'helpers/saved-metadata'
import { HeroIntro } from './intro'
import { Viewport } from './viewport'
import { metadataSnippets, useFetchMetadata } from './use-fetch-metadata'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import { METADATA_TOGGLES, metadataQuery } from './metadata-options'

const DEFAULT_HISTORY = [
  SAVED_METADATA.url,
  FIRST_URL,
  'https://unavatar.io',
  'https://plausible.io'
]

export const Hero = function Hero ({
  onRequestTiming,
  onUrlChange,
  onDataChange
}) {
  const hero = useHeroState(SAVED_METADATA)
  const { result, isLoading, nerdStats, request } = hero

  const [options, handleToggle] = useOptionToggles({
    toggles: METADATA_TOGGLES,
    product: 'metadata',
    onChange: nextOptions =>
      fetchMetadata(browser.currentUrl, { options: nextOptions })
  })

  const fetchMetadata = useFetchMetadata({
    ...request,
    onRequestTiming,
    onUrlChange,
    onDataChange,
    options
  })

  const browser = useBrowserNavigation({
    firstUrl: SAVED_METADATA.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchMetadata,
    hasNerdStats: Boolean(nerdStats?.stats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => metadataSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const prompt = agentUrlPrompt('metadata', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${metadataQuery(
    browser.currentUrl,
    options
  )}`

  return (
    <HeroFrame intro={<HeroIntro />}>
      <DemoBox>
        <HeroWindow
          browser={browser}
          hero={hero}
          apiUrl={apiUrl}
          snippets={snippets}
          prompt={prompt}
        >
          {frame => (
            <Viewport
              {...frame}
              metaData={result}
              isSaved={result === SAVED_METADATA}
            />
          )}
        </HeroWindow>
        <OptionToggles
          label='Metadata options'
          toggles={METADATA_TOGGLES}
          values={options}
          onToggle={handleToggle}
        />
      </DemoBox>
    </HeroFrame>
  )
}
