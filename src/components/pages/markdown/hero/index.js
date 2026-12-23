import React, { useMemo } from 'react'
import { agentUrlPrompt } from 'helpers/agent-prompt'
import { useBrowserNavigation } from 'components/hook/use-browser-navigation'
import { HeroWindow } from 'components/patterns/BrowserHero/HeroWindow'
import { useHeroState } from 'components/patterns/BrowserHero/use-hero-state'
import { DemoBox } from 'components/patterns/BrowserHero/DemoBox'
import { HeroFrame } from 'components/patterns/BrowserHero/HeroFrame'
import { SAVED_EXAMPLE } from '../saved-example'
import { HeroIntro } from './intro'
import { useOptionToggles } from 'components/hook/use-option-toggles'
import { OptionToggles } from 'components/patterns/OptionToggles/OptionToggles'
import { MARKDOWN_TOGGLES, markdownQuery } from './markdown-options'
import { Viewport } from './viewport'
import { markdownSnippets, useFetchMarkdown } from './use-fetch-markdown'
import { useStreamedContent } from 'components/hook/use-streamed-content'

const DEFAULT_HISTORY = [
  SAVED_EXAMPLE.url,
  'https://microlink.io',
  'https://unavatar.io',
  'https://stripe.com'
]

export const Hero = function Hero ({ onRequestTiming }) {
  const hero = useHeroState(SAVED_EXAMPLE)
  const { result: output, isLoading, request } = hero

  const { displayedContent } = useStreamedContent(output.markdown)

  const [options, handleToggle] = useOptionToggles({
    toggles: MARKDOWN_TOGGLES,
    product: 'markdown',
    onChange: nextOptions =>
      fetchMarkdown(browser.currentUrl, { options: nextOptions })
  })

  const fetchMarkdown = useFetchMarkdown({
    onRequestTiming,
    abortRef: request.abortRef,
    setIsLoading: request.setIsLoading,
    setError: request.setError,
    setOutput: request.setResult,
    options
  })

  const browser = useBrowserNavigation({
    firstUrl: SAVED_EXAMPLE.url,
    defaultHistory: DEFAULT_HISTORY,
    load: fetchMarkdown,
    hasNerdStats: Boolean(output.nerdStats),
    detailsPending: isLoading
  })

  const snippets = useMemo(
    () => markdownSnippets(browser.currentUrl, options),
    [browser.currentUrl, options]
  )
  const prompt = agentUrlPrompt('markdown', browser.currentUrl)
  const apiUrl = `https://api.microlink.io?${markdownQuery(
    browser.currentUrl,
    options
  )}`

  return (
    <HeroFrame intro={<HeroIntro />} demoMinWidth='0'>
      <DemoBox inline>
        <HeroWindow
          browser={browser}
          hero={{ ...hero, nerdStats: output.nerdStats }}
          apiUrl={apiUrl}
          snippets={snippets}
          prompt={prompt}
        >
          {frame => <Viewport {...frame} displayedContent={displayedContent} />}
        </HeroWindow>
        <OptionToggles
          label='Markdown options'
          toggles={MARKDOWN_TOGGLES}
          values={options}
          onToggle={handleToggle}
        />
      </DemoBox>
    </HeroFrame>
  )
}
