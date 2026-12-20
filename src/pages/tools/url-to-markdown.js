import { CDN_EDGES } from 'helpers/cdn-edges'
import { trackEvent } from 'helpers/gtag'
import {
  borders,
  colors,
  layout,
  theme,
  transition,
  space,
  SECTION_VERTICAL_SPACING
} from 'theme'
import React, { useState, useCallback, useEffect, useRef } from 'react'
import {
  Globe,
  FileText,
  Settings,
  Download,
  Clipboard,
  Check,
  Code,
  ChevronDown,
  X
} from 'lucide-react'
import isUrl from 'is-url-http/lightweight'
import prependHttp from 'prepend-http'
import styled, { keyframes } from 'styled-components'
import microlink from 'helpers/microlink'

import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Caps from 'components/elements/Caps'
import Choose from 'components/elements/Choose'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Input, { URL_FIELD_WIDTH } from 'components/elements/Input/Input'
import LineBreak from 'components/elements/LineBreak'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import ArrowLink from 'components/patterns/ArrowLink'
import Block from 'components/patterns/Block/Block'
import Caption from 'components/patterns/Caption/Caption'
import Faq from 'components/patterns/Faq/Faq'
import Features from 'components/patterns/Features/Features'
import Layout from 'components/patterns/Layout'
import Tooltip from 'components/patterns/Tooltip/Tooltip'
import {
  extractNerdStats,
  buildSdkQuery
} from 'components/patterns/NerdStats/NerdStats'
import { useClipboard } from 'components/hook/use-clipboard'
import { useLocalStorage } from 'components/hook/use-local-storage'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { normalizeApiError } from 'helpers/api-error'

import {
  SectionIcon,
  UseCaseCard,
  FadeIn,
  HistoryScrollContainer,
  MOBILE_BP
} from 'components/pages/screenshot'
import { SettingCheckbox } from 'components/pages/screenshot/tool/settings'
import { HowItWorks } from 'components/pages/screenshot/tool/how-it-works'
import { UseCases } from 'components/pages/screenshot/tool/use-cases'
import {
  DEFAULT_MARKDOWN_OPTIONS,
  editHistoryEntry,
  getConversionRequest,
  getHistoryFilename,
  getHistoryOptions,
  hasNonDefaultOptions,
  prependHistoryEntry,
  removeHistoryEntry,
  stringifyTruncatedResponse,
  stripNoisyMeta
} from 'components/pages/markdown/tool/conversion'
import { ConversionLoading } from 'components/pages/markdown/tool/preview/conversion-loading'
import { MarkdownActions } from 'components/pages/markdown/tool/preview/markdown-actions'
import { MarkdownContent } from 'components/pages/markdown/tool/preview/markdown-content'
import { SpinningLoader } from 'components/pages/markdown/tool/spinning-loader'
import { useMarkdownEditor } from 'components/pages/markdown/tool/use-markdown-editor'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { useForcedError } from 'components/hook/use-forced-error'
import { ToolSheet } from 'components/patterns/Tools/ToolSurface'

/* ─── Constants ────────────────────────────────────────── */

const normalizeUrl = rawUrl => {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''
  return prependHttp(trimmed)
}

const PREVIEW_HEIGHT = '450px'
const PREVIEW_HEIGHT_MOBILE = '400px'

const FEATURES_LIST = [
  {
    title: 'Fast CDN Delivery',
    description: `Web to markdown conversion served via a global CDN with ${CDN_EDGES} edge locations. Lightning-fast URL to md delivery anywhere in the world.`
  },
  {
    title: 'Smart Caching',
    description:
      "Automatic edge caching with configurable TTL. Cached URL to markdown responses are free and don't count against your plan."
  },
  {
    title: 'Zero-Config API',
    description:
      'Convert any URL to a markdown file with a simple REST call. No browsers to manage, no infrastructure to maintain.'
  }
]

const HOW_IT_WORKS = [
  {
    icon: Globe,
    title: 'Paste a URL',
    description:
      'Enter any website URL: blogs, docs, SPAs, or JavaScript-rendered pages.'
  },
  {
    icon: Settings,
    title: 'Set Options',
    description:
      'Metadata is included by default: title, description, logo, and more. Block ads, target HTML selectors, or toggle metadata off in one click.'
  },
  {
    icon: FileText,
    title: 'Get Markdown',
    description:
      'Hit Convert and get clean, structured markdown from the web page in seconds.'
  },
  {
    icon: Download,
    title: 'Edit, Copy & Download',
    description:
      'Edit the result inline, copy to clipboard, or download as a .md file. Your history is saved locally.'
  }
]

const REASON_TO_USE = [
  {
    title: 'Clean Markdown Output',
    description:
      'Convert any webpage to well-structured markdown. Headings, lists, links, images, code blocks, and tables are all preserved, and you can edit the result directly in the browser to make it even cleaner before saving, copying, or downloading.'
  },
  {
    title: 'LLM-Ready Metadata',
    description:
      'Every conversion includes page metadata by default: URL, title, description, logo, and more. This gives LLMs richer context about the source. Need just the content? Turn metadata off in one click.'
  },
  {
    title: 'Works on Any Website',
    description: (
      <>
        Static sites, SPAs, JavaScript-rendered pages: it handles them all.
        Developers calling the <Link href='/markdown'>Markdown API</Link> with
        an API key also get past bot protection. Enable{' '}
        <Link href='/docs/guides/data-extraction/page-preparation'>
          prerendering
        </Link>{' '}
        for client-side apps.
      </>
    )
  },
  {
    title: 'Target Specific Content',
    description: (
      <>
        Extract the full page by default, or use an HTML selector to target
        specific sections. All matching elements are joined automatically.{' '}
        <Link href='/docs/guides/content-conversion/url-to-markdown#scope-noisy-pages'>
          Learn about scoped Markdown
        </Link>
        .
      </>
    )
  },
  {
    title: 'Free + No Login',
    description: `Free website to markdown tool with ${KEYLESS_REQUESTS_PER_DAY} conversions per day. No account needed, no branding, no strings attached.`
  },
  {
    title: 'API Integration Ready',
    description: (
      <>
        Built on the <Link href='/markdown'>Microlink Markdown API</Link>.
        Integrate with any language via REST or the{' '}
        <Link href='/integrations/sdk'>Microlink SDK</Link>.
      </>
    )
  }
]

const USE_CASES = [
  {
    title: 'For AI & LLM Pipelines',
    items: [
      'Turn any URL into markdown context with metadata for AI agents',
      'Build RAG pipelines with title, description, and logo alongside content',
      'Cut token costs with structured markdown instead of raw HTML',
      'Toggle metadata off when you only need the raw content'
    ],
    link: {
      href: '/docs/guides/content-conversion/url-to-markdown',
      alt: 'URL to Markdown conversion guide',
      text: 'Read the conversion guide'
    }
  },
  {
    title: 'For Content Teams',
    items: [
      'Migrate web pages to markdown-based CMS platforms',
      'Archive webpages as portable .md files',
      'Repurpose blog posts, articles, and documentation',
      'Edit extracted markdown before exporting'
    ],
    link: {
      href: '/docs/guides/content-conversion/url-to-markdown#scope-noisy-pages',
      alt: 'Scoped Markdown conversion',
      text: 'Learn about scoped extraction'
    }
  },
  {
    title: 'For Developers',
    items: [
      'Automate URL to markdown file conversion via API',
      'Build content pipelines with clean, structured data',
      'Convert web documentation to markdown files at scale',
      'Integrate into CI/CD for automated content syncing'
    ],
    link: {
      href: '/markdown',
      alt: 'Markdown API landing page',
      text: 'Explore the Markdown API'
    }
  }
]

/* ─── Page-specific Styled Components ──────────────────── */

const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
`

const ModalBox = styled(Box)`
  ${theme({
    bg: 'white',
    borderRadius: '12px',
    p: 4,
    fontFamily: 'sans'
  })}
  width: 380px;
  max-width: calc(100vw - 32px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
`

const ModalTitle = styled(Text)`
  ${theme({
    fontSize: 2,
    fontWeight: 'bold',
    color: 'black80',
    pb: 2
  })}
`

const ModalDesc = styled(Text)`
  ${theme({
    fontSize: 1,
    color: 'black60',
    pb: 4
  })}
`

const ModalActions = styled(Flex)`
  ${theme({ gap: 2 })}
  justify-content: flex-end;
`

const ModalBtn = styled(Box).attrs({ as: 'button', type: 'button' })`
  ${theme({
    fontFamily: 'sans',
    fontSize: 0,
    fontWeight: 'bold',
    borderRadius: '6px',
    cursor: 'pointer'
  })}
  padding: 8px 16px;
  border: none;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: opacity ${transition.short};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

const UnsavedChangesModal = ({ onSave, onDiscard, onClose }) => (
  <ModalBackdrop onClick={onClose}>
    <ModalBox onClick={e => e.stopPropagation()}>
      <Flex css={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <ModalTitle>Unsaved changes</ModalTitle>
        <Box
          as='button'
          type='button'
          onClick={onClose}
          css={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: colors.black40,
            padding: 0,
            lineHeight: 1,
            '&:hover': { color: colors.black80 }
          }}
          aria-label='Close'
        >
          <X size={18} />
        </Box>
      </Flex>
      <ModalDesc>You have unsaved edits. What would you like to do?</ModalDesc>
      <ModalActions>
        <ModalBtn
          onClick={onDiscard}
          css={{
            background: 'transparent',
            color: colors.black60,
            '&:hover': { opacity: 0.7 }
          }}
        >
          Don't save
        </ModalBtn>
        <ModalBtn
          onClick={onSave}
          css={{
            background: colors.black,
            color: 'white',
            '&:hover': { opacity: 0.85 }
          }}
        >
          Save changes
        </ModalBtn>
      </ModalActions>
    </ModalBox>
  </ModalBackdrop>
)

const AdvancedToggle = styled(Flex).attrs({ as: 'button', type: 'button' })`
  ${theme({
    alignItems: 'center',
    gap: '6px',
    py: 2,
    px: 0,
    fontSize: 0,
    fontWeight: 'bold',
    fontFamily: 'sans',
    color: 'black60',
    cursor: 'pointer'
  })}
  background: none;
  border: none;
  width: 100%;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    color: ${colors.black80};
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }

  svg {
    transition: transform 200ms ease;
  }

  @media (prefers-reduced-motion: reduce) {
    svg {
      transition: none;
    }
  }
`

/* ─── Omnibox + Settings Popover ──────────────────────── */

const SettingsIconButton = styled(Box).attrs({ as: 'button', type: 'button' })`
  ${theme({
    borderRadius: '50%',
    cursor: 'pointer',
    color: 'black50',
    flexShrink: 0
  })}
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: none;
  background: transparent;
  transition: background ${transition.short}, color ${transition.short};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  position: relative;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &:hover {
    background: ${colors.black05};
    color: ${colors.black80};
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

const PopoverBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 99;

  @media (max-width: ${MOBILE_BP - 1}px) {
    background: rgba(0, 0, 0, 0.3);
  }
`

const popoverEnter = keyframes`
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
`

const PopoverPanel = styled(Box)`
  ${theme({
    bg: 'white',
    borderRadius: 3,
    border: 1,
    borderColor: 'black10',
    p: 3,
    fontFamily: 'sans'
  })}
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 100;
  width: 340px;
  max-width: calc(100vw - 32px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.06);
  animation: ${popoverEnter} 200ms cubic-bezier(0.4, 0, 0.2, 1);

  @media (max-width: ${MOBILE_BP - 1}px) {
    position: fixed;
    top: auto;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    max-width: 100%;
    border-radius: 16px 16px 0 0;
    padding-bottom: calc(${space[3]} + env(safe-area-inset-bottom));
    animation: none;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const ActiveDot = styled.span`
  position: absolute;
  top: 7px;
  right: 7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #8b5cf6;
  pointer-events: none;
`

const MARKDOWN_SETTINGS = [
  {
    name: 'meta',
    label: 'Include metadata',
    hint: 'Returns page metadata (URL, title, description, logo, etc.) alongside the markdown, useful for giving extra context to an LLM'
  },
  {
    name: 'toc',
    label: 'Include table of contents',
    hint: 'Opens the markdown with a list of every heading. Turn it off for LLMs and embeddings, since it repeats each heading'
  },
  {
    name: 'images',
    label: 'Include images',
    hint: 'Keeps images in the markdown. Turn it off to keep only the text'
  },
  {
    name: 'links',
    label: 'Include link URLs',
    hint: 'Keeps the URL of every link. Turn it off to keep only the link text'
  },
  {
    name: 'adblock',
    label: 'Block ads and banners',
    hint: 'Removes ads and cookie banners before extraction'
  },
  {
    name: 'cache',
    label: 'Use cache',
    hint: 'Uses cached markdown if available, otherwise generates fresh'
  }
]

const SettingsPopover = ({
  options,
  setOptions,
  showAdvanced,
  setShowAdvanced
}) => (
  <PopoverPanel onClick={e => e.stopPropagation()}>
    {MARKDOWN_SETTINGS.map(setting => (
      <SettingCheckbox
        key={setting.name}
        {...setting}
        options={options}
        setOptions={setOptions}
      />
    ))}

    <Box css={theme({ pt: 2, borderTop: 1, borderColor: 'black05', mt: 2 })}>
      <AdvancedToggle
        onClick={() => setShowAdvanced(prev => !prev)}
        aria-expanded={showAdvanced}
        aria-controls='md-advanced-options'
      >
        <ChevronDown
          size={16}
          style={{
            transform: showAdvanced ? 'rotate(180deg)' : 'rotate(0deg)'
          }}
        />
        Advanced options
      </AdvancedToggle>

      {showAdvanced
        ? (
          <Box id='md-advanced-options' css={theme({ pt: 1 })}>
            <SettingCheckbox
              name='waitForLoad'
              label='Wait for all the elements to load'
              hint='Renders the page in a real browser and waits for every resource to load. It is slower but sees all content including lazy-loaded elements, SPAs, and client-side rendered pages'
              options={options}
              setOptions={setOptions}
            />

            <Box css={theme({ pt: 3 })}>
              <Input
                id='md-selector'
                label='HTML Selector'
                hint='Matches every element and joins their markdown.'
                placeholder='e.g., article…'
                value={options.customSelector}
                onChange={e =>
                  setOptions(prev => ({
                    ...prev,
                    customSelector: e.target.value
                  }))}
                spellCheck={false}
                autoComplete='off'
                css={theme({
                  width: '100%',
                  fontFamily: 'mono',
                  fontSize: [1, 1, 0, 0]
                })}
              />
            </Box>

            <Box css={theme({ pt: 3 })}>
              <Input
                id='md-exclude'
                label='Exclude selectors'
                hint='Removes these elements before conversion. Separate selectors with commas.'
                placeholder='e.g., nav, footer, .cookie-banner…'
                value={options.excludeSelectors}
                onChange={e =>
                  setOptions(prev => ({
                    ...prev,
                    excludeSelectors: e.target.value
                  }))}
                spellCheck={false}
                autoComplete='off'
                css={theme({
                  width: '100%',
                  fontFamily: 'mono',
                  fontSize: [1, 1, 0, 0]
                })}
              />
            </Box>
          </Box>
          )
        : null}
    </Box>
  </PopoverPanel>
)

/* ─── Animated Results Wrapper ────────────────────────── */

const ResultsExpandWrapper = styled(Box).withConfig({
  shouldForwardProp: prop => !['$expanded'].includes(prop)
})`
  display: grid;
  transition: grid-template-rows 500ms cubic-bezier(0.4, 0, 0.2, 1);
  grid-template-rows: ${({ $expanded }) => ($expanded ? '1fr' : '0fr')};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

const ResultsExpandInner = styled(Box)`
  overflow: hidden;
  min-height: 0;
`

const MARKDOWN_HISTORY_KEY = 'markdown-history'

const HistoryCard = styled(Box).withConfig({
  shouldForwardProp: prop => !['$active'].includes(prop)
})`
  position: relative;
  flex-shrink: 0;
  width: 250px;
  height: 150px;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  scroll-snap-align: start;
  background: white;
  border: 2px solid ${({ $active }) => ($active ? colors.link : colors.black10)};
  transition: border-color ${transition.medium}, box-shadow ${transition.medium},
    transform ${transition.short};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &:hover {
    border-color: ${({ $active }) => ($active ? colors.link : colors.black20)};
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

const HistoryCardContent = styled(Box)`
  ${theme({
    p: 2,
    fontFamily: 'mono',
    fontSize: '10px',
    lineHeight: 1,
    color: 'black50'
  })}
  height: 100%;
  overflow: hidden;
  white-space: pre-wrap;
  word-break: break-word;
  mask-image: linear-gradient(to bottom, black 60%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, black 60%, transparent 100%);
`

const HistoryCardUrl = styled(Text)`
  ${theme({
    fontSize: 0,
    fontWeight: 'bold',
    fontFamily: 'sans',
    color: 'black80',
    pb: 1
  })}
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const HistoryDeleteButton = styled(Box).attrs({
  as: 'button',
  type: 'button'
})`
  position: absolute;
  top: 6px;
  right: 6px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: rgba(220, 38, 38, 0.9);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity ${transition.short}, background ${transition.short};
  z-index: 1;
  padding: 0;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  ${HistoryCard}:hover &,
  ${HistoryCard}:focus-within & {
    opacity: 1;
  }

  &:hover {
    background: rgba(185, 28, 28, 1);
  }

  &:focus-visible {
    opacity: 1;
    outline: 2px solid white;
    outline-offset: 1px;
  }
`

const EditedTag = styled.span`
  ${theme({
    fontFamily: 'sans',
    fontSize: '9px',
    fontWeight: 'bold',
    color: 'white',
    borderRadius: '4px'
  })}
  position: absolute;
  bottom: 6px;
  left: 6px;
  padding: 2px 6px;
  background: ${colors.link};
  text-transform: uppercase;
  letter-spacing: 0.5px;
  z-index: 1;
  pointer-events: none;
`

const HistoryCardAction = styled(Box).attrs({
  as: 'button',
  type: 'button'
})`
  position: absolute;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.75);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity ${transition.short}, background ${transition.short};
  z-index: 1;
  padding: 0;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  ${HistoryCard}:hover &,
  ${HistoryCard}:focus-within & {
    opacity: 1;
  }

  &:hover {
    background: rgba(0, 0, 0, 0.8);
  }

  &:focus-visible {
    opacity: 1;
    outline: 2px solid white;
    outline-offset: 1px;
  }
`

/* ─── Markdown History ─────────────────────────────────── */

const MarkdownHistory = ({
  entries,
  activeId,
  onSelect,
  onDelete,
  onCopy,
  onDownload,
  disabled
}) => {
  const scrollRef = useRef(null)
  const prevFirstIdRef = useRef(null)
  const [copiedId, setCopiedId] = useState(null)
  const [downloadedId, setDownloadedId] = useState(null)

  const handleCopy = useCallback(
    (e, entry) => {
      e.stopPropagation()
      if (disabled) return
      onCopy(entry)
      setCopiedId(entry.id)
      setTimeout(() => setCopiedId(null), 1500)
    },
    [disabled, onCopy]
  )

  const handleDownload = useCallback(
    (e, entry) => {
      e.stopPropagation()
      if (disabled) return
      onDownload(entry)
      setDownloadedId(entry.id)
      setTimeout(() => setDownloadedId(null), 1500)
    },
    [disabled, onDownload]
  )

  useEffect(() => {
    const firstId = entries?.[0]?.id
    if (firstId && firstId !== prevFirstIdRef.current && scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' })
    }
    prevFirstIdRef.current = firstId
  }, [entries])

  if (!entries || entries.length === 0) return null

  return (
    <Box css={theme({ pt: [3, 3, 4, 4] })}>
      <Flex
        css={theme({
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2
        })}
      >
        <Text
          css={theme({
            fontSize: 1,
            fontWeight: 'bold',
            color: 'black50',
            fontFamily: 'sans'
          })}
        >
          Recent conversions
        </Text>
      </Flex>
      <HistoryScrollContainer
        ref={scrollRef}
        role='list'
        aria-label='Conversion history'
      >
        {entries.map(entry => (
          <HistoryCard
            key={entry.id}
            role='listitem'
            $active={entry.id === activeId}
            tabIndex={disabled ? -1 : 0}
            aria-label={`Load markdown of ${entry.settings.url}`}
            onClick={() => !disabled && onSelect(entry)}
            onKeyDown={e => {
              if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault()
                onSelect(entry)
              }
            }}
            style={
              disabled ? { opacity: 0.5, cursor: 'not-allowed' } : undefined
            }
          >
            {entry.edited ? <EditedTag>edited</EditedTag> : null}
            <HistoryCardContent>
              <HistoryCardUrl>{entry.settings.url}</HistoryCardUrl>
              {entry.markdown?.slice(0, 300)}
            </HistoryCardContent>
            <HistoryCardAction
              aria-label={`Copy markdown of ${entry.settings.url}`}
              disabled={disabled || undefined}
              style={{ bottom: 8, right: 50 }}
              onClick={e => handleCopy(e, entry)}
            >
              {copiedId === entry.id
                ? (
                  <Check size={15} />
                  )
                : (
                  <Clipboard size={15} />
                  )}
            </HistoryCardAction>
            <HistoryCardAction
              aria-label={`Download markdown of ${entry.settings.url}`}
              disabled={disabled || undefined}
              style={{ bottom: 8, right: 8 }}
              onClick={e => handleDownload(e, entry)}
            >
              {downloadedId === entry.id
                ? (
                  <SpinningLoader size={15} />
                  )
                : (
                  <Download size={15} />
                  )}
            </HistoryCardAction>
            <HistoryDeleteButton
              aria-label={`Delete markdown of ${entry.settings.url}`}
              disabled={disabled || undefined}
              onClick={e => {
                e.stopPropagation()
                if (!disabled) onDelete(entry.id)
              }}
            >
              <X size={12} />
            </HistoryDeleteButton>
          </HistoryCard>
        ))}
      </HistoryScrollContainer>
    </Box>
  )
}

/* ─── Markdown Preview Display ─────────────────────────── */

const MarkdownPreviewDisplay = ({
  url,
  markdown,
  jsonData,
  isLoading,
  error,
  onRetry,
  nerdStats,
  mqlQuery,
  responseData,
  showNerdStats,
  onToggleNerdStats,
  isEditing,
  onToggleEdit,
  editedMarkdown,
  onEditChange,
  onSave,
  saveState
}) => {
  const [ClipboardComponent, toClipboard] = useClipboard()
  const [copied, setCopied] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

  const currentMarkdown = isEditing ? editedMarkdown : markdown

  const ensureSavedThen = useCallback(
    action => {
      if (isEditing && editedMarkdown !== markdown) {
        onSave()
        setTimeout(() => action(editedMarkdown), 50)
      } else {
        action(currentMarkdown)
      }
    },
    [isEditing, editedMarkdown, markdown, onSave, currentMarkdown]
  )

  const handleCopy = useCallback(() => {
    trackEvent('markdown copy')
    ensureSavedThen(text => {
      toClipboard({
        copy: text || '',
        text: Tooltip.TEXT.COPIED('Markdown')
      })
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }, [ensureSavedThen, toClipboard])

  const handleDownload = useCallback(() => {
    trackEvent('markdown download')
    ensureSavedThen(text => {
      if (!text) return
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `markdown-${Date.now()}.md`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      setDownloaded(true)
      setTimeout(() => setDownloaded(false), 1500)
    })
  }, [ensureSavedThen])

  const displayContent = jsonData || markdown

  return (
    <ToolSheet
      css={{
        height: PREVIEW_HEIGHT_MOBILE,
        [`@media (min-width: ${MOBILE_BP}px)`]: {
          height: PREVIEW_HEIGHT
        }
      }}
    >
      <Choose>
        <Choose.When condition={isLoading}>
          <ConversionLoading key='loading' />
        </Choose.When>

        <Choose.When condition={!!error}>
          <FadeIn
            key='error'
            css={theme({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
              px: 4,
              textAlign: 'center'
            })}
          >
            <ToolError
              error={error}
              onRetry={onRetry}
              source='url-to-markdown'
            />
          </FadeIn>
        </Choose.When>

        <Choose.When condition={!!displayContent}>
          <FadeIn
            key='result'
            css={theme({
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: 0
            })}
          >
            <MarkdownContent
              displayContent={displayContent}
              nerdStats={nerdStats}
              mqlQuery={mqlQuery}
              responseData={responseData}
              showNerdStats={showNerdStats}
              isEditing={isEditing}
              editedMarkdown={editedMarkdown}
              onEditChange={onEditChange}
              onSave={onSave}
              saveState={saveState}
            />

            <MarkdownActions
              handleCopy={handleCopy}
              copied={copied}
              handleDownload={handleDownload}
              downloaded={downloaded}
              onToggleEdit={onToggleEdit}
              isEditing={isEditing}
              nerdStats={nerdStats}
              showNerdStats={showNerdStats}
              onToggleNerdStats={onToggleNerdStats}
            />
          </FadeIn>
          <ClipboardComponent />
        </Choose.When>

        <Choose.Otherwise>{null}</Choose.Otherwise>
      </Choose>
    </ToolSheet>
  )
}

/* ─── Omnibar (replaces sidebar OptionsPanel) ─────────── */

const Omnibar = ({ options, setOptions, onSubmit, isLoading }) => {
  const [urlError, setUrlError] = useState('')
  const [showPopover, setShowPopover] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const popoverAnchorRef = useRef(null)

  const hasNonDefaultSettings = hasNonDefaultOptions(options)

  const handleUrlChange = useCallback(
    e => {
      const val = e.target.value
      setOptions(prev => ({ ...prev, url: val }))
      setUrlError(prev => (prev ? '' : prev))
    },
    [setOptions]
  )

  const handleSubmit = useCallback(() => {
    const url = normalizeUrl(options.url)
    if (!url || !isUrl(url)) {
      setUrlError('Please enter a valid URL (e.g., example.com)')
      return
    }

    setOptions(prev => ({ ...prev, url }))
    setUrlError('')
    setShowPopover(false)
    onSubmit(url)
  }, [options.url, onSubmit, setOptions])

  return (
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: 'auto auto',
        justifyContent: 'center',
        alignItems: 'center',
        columnGap: '6px',
        width: '100%'
      })}
    >
      <Box ref={popoverAnchorRef} css={{ position: 'relative' }}>
        <SettingsIconButton
          onClick={() => setShowPopover(prev => !prev)}
          aria-label='Conversion settings'
          aria-expanded={showPopover}
        >
          <Settings size={18} />
          {hasNonDefaultSettings ? <ActiveDot /> : null}
        </SettingsIconButton>
        {showPopover
          ? (
            <>
              <PopoverBackdrop onClick={() => setShowPopover(false)} />
              <SettingsPopover
                options={options}
                setOptions={setOptions}
                showAdvanced={showAdvanced}
                setShowAdvanced={setShowAdvanced}
              />
            </>
            )
          : null}
      </Box>

      <Flex css={{ minWidth: 0 }}>
        <Input
          id='md-url'
          autoFocus
          type='url'
          inputMode='url'
          autoComplete='url'
          label='URL'
          example='metascraper.js.org'
          value={options.url}
          onChange={handleUrlChange}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault()
              if (!isLoading) handleSubmit()
            }
          }}
          aria-describedby={urlError ? 'md-url-error' : undefined}
          aria-invalid={!!urlError}
          labelCss={{ width: URL_FIELD_WIDTH, minWidth: 0, flexShrink: 1 }}
        />
        <Button
          type='button'
          onClick={handleSubmit}
          loading={isLoading}
          css={theme({ ml: 2, flexShrink: 0 })}
        >
          Convert
        </Button>
      </Flex>
      {urlError
        ? (
          <Text
            id='md-url-error'
            role='alert'
            css={theme({
              gridColumn: '1 / -1',
              color: 'fullscreen',
              fontSize: 0,
              pt: 1,
              textAlign: 'center'
            })}
          >
            {urlError}
          </Text>
          )
        : null}
    </Box>
  )
}

/* ─── Main Tool Section ────────────────────────────────── */

const MarkdownTool = () => {
  const [options, setOptions] = useState({
    url: '',
    ...DEFAULT_MARKDOWN_OPTIONS
  })

  const [isLoading, setIsLoading] = useState(false)
  const [markdown, setMarkdown] = useState(null)
  const [requestError, setError] = useState(null)
  const error = useForcedError(requestError)
  const [lastUrl, setLastUrl] = useState('')
  const [nerdStats, setNerdStats] = useState(null)
  const [mqlQuery, setMqlQuery] = useState(null)
  const [responseData, setResponseData] = useState(null)
  const [showNerdStats, setShowNerdStats] = useState(false)

  const [history, setHistory] = useLocalStorage(MARKDOWN_HISTORY_KEY, [])
  const [activeHistoryId, setActiveHistoryId] = useState(null)

  const safeHistory = Array.isArray(history) ? history : []

  const persistEdits = useCallback(
    md => {
      setMarkdown(md)
      if (activeHistoryId) {
        setHistory(prev => editHistoryEntry(prev, activeHistoryId, md))
      }
    },
    [activeHistoryId, setHistory]
  )

  const {
    isEditing,
    editedMarkdown,
    saveState,
    showUnsavedModal,
    exitEditMode,
    runOrConfirm,
    handleModalSave,
    handleModalDiscard,
    handleModalClose,
    handleToggleEdit,
    handleEditChange,
    handleSave
  } = useMarkdownEditor({ markdown, persistEdits })

  const executeSubmit = useCallback(
    async url => {
      trackEvent('markdown convert')
      setIsLoading(true)
      setError(null)
      setMarkdown(null)
      setShowNerdStats(false)
      exitEditMode()
      setLastUrl(url)

      try {
        const mqlOpts = getConversionRequest(options)
        const queryStr = buildSdkQuery(url, mqlOpts)
        setMqlQuery(queryStr)

        let response = null
        let headerStats = null
        let truncatedResponseStr = null
        let md = null
        try {
          response = await microlink.request(url, mqlOpts)
          md = stripNoisyMeta(response.data?.markdown)

          if (!md) {
            setError({ code: 'EMPTY_MARKDOWN' })
          }

          setMarkdown(md)
          headerStats = extractNerdStats(response.response?.headers)
          setNerdStats(headerStats)

          truncatedResponseStr = stringifyTruncatedResponse(response)
          setResponseData(truncatedResponseStr)
        } catch (err) {
          setError(
            normalizeApiError.fromMql(err, 'Failed to convert to markdown.')
          )
        }

        if (md) {
          const entryId = String(Date.now())
          setHistory(prev =>
            prependHistoryEntry(prev, {
              id: entryId,
              markdown: md,
              nerdStats: headerStats,
              mqlQuery: queryStr,
              responseData: truncatedResponseStr,
              url,
              options
            })
          )
          setActiveHistoryId(entryId)
        }
      } catch (err) {
        setError(
          normalizeApiError.fromMql(err, 'Failed to convert to markdown.')
        )
      } finally {
        setIsLoading(false)
      }
    },
    [options, exitEditMode, setHistory]
  )

  const handleSubmit = useCallback(
    url => runOrConfirm(() => executeSubmit(url)),
    [runOrConfirm, executeSubmit]
  )

  const applyHistoryEntry = useCallback(
    entry => {
      const { settings } = entry
      setOptions(getHistoryOptions(settings))
      setMarkdown(entry.markdown || '')
      setLastUrl(settings.url)
      setNerdStats(entry.nerdStats || null)
      setMqlQuery(entry.mqlQuery || null)
      setResponseData(entry.responseData || null)
      setError(null)
      exitEditMode()
      setActiveHistoryId(entry.id)
    },
    [exitEditMode]
  )

  const handleHistorySelect = useCallback(
    entry => runOrConfirm(() => applyHistoryEntry(entry)),
    [runOrConfirm, applyHistoryEntry]
  )

  const handleHistoryDelete = useCallback(
    id => {
      setHistory(prev => removeHistoryEntry(prev, id))
      setActiveHistoryId(prev => (prev === id ? null : prev))
    },
    [setHistory]
  )

  const [HistoryClipboard, historyToClipboard] = useClipboard()

  const handleHistoryCopy = useCallback(
    entry => {
      historyToClipboard({
        copy: entry.markdown || '',
        text: Tooltip.TEXT.COPIED('Markdown')
      })
    },
    [historyToClipboard]
  )

  const handleHistoryDownload = useCallback(entry => {
    if (!entry.markdown) return
    const blob = new Blob([entry.markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = getHistoryFilename(entry)
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  const handleRetry = useCallback(() => {
    if (lastUrl) handleSubmit(lastUrl)
  }, [lastUrl, handleSubmit])

  const hasContent = !!(markdown || error || isLoading)

  return (
    <Container
      as='section'
      id='tool'
      css={theme({
        px: ['16px', '25px'],
        maxWidth: [layout.normal, layout.normal, layout.normal, layout.normal],
        py: SECTION_VERTICAL_SPACING
      })}
    >
      <Flex
        css={theme({
          flexDirection: 'column',
          alignItems: 'center',
          gap: 3,
          width: '100%'
        })}
      >
        <Omnibar
          options={options}
          setOptions={setOptions}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />

        <Box css={{ width: '100%' }}>
          <ResultsExpandWrapper $expanded={hasContent}>
            <ResultsExpandInner>
              <MarkdownPreviewDisplay
                url={lastUrl}
                markdown={markdown}
                isLoading={isLoading}
                error={error}
                onRetry={handleRetry}
                nerdStats={nerdStats}
                mqlQuery={mqlQuery}
                responseData={responseData}
                showNerdStats={showNerdStats}
                onToggleNerdStats={() => setShowNerdStats(prev => !prev)}
                isEditing={isEditing}
                onToggleEdit={handleToggleEdit}
                editedMarkdown={editedMarkdown}
                onEditChange={handleEditChange}
                onSave={handleSave}
                saveState={saveState}
              />
            </ResultsExpandInner>
          </ResultsExpandWrapper>
        </Box>
      </Flex>

      {safeHistory.length > 0
        ? (
          <MarkdownHistory
            entries={safeHistory}
            activeId={activeHistoryId}
            onSelect={handleHistorySelect}
            onDelete={handleHistoryDelete}
            onCopy={handleHistoryCopy}
            onDownload={handleHistoryDownload}
            disabled={isLoading}
          />
          )
        : null}
      <HistoryClipboard />
      {showUnsavedModal
        ? (
          <UnsavedChangesModal
            onSave={handleModalSave}
            onDiscard={handleModalDiscard}
            onClose={handleModalClose}
          />
          )
        : null}
    </Container>
  )
}

/* ─── Hero Section ─────────────────────────────────────── */

const Hero = () => (
  <Flex
    as='section'
    id='hero'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      pt: [1],
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <Heading
      css={theme({
        px: [3, 3],
        maxWidth: [layout.large, layout.large, '100%', '100%']
      })}
    >
      Website to Markdown <LineBreak breakpoints={[0, 1]} /> Converter
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [2, 2, 3, 3],
        px: 3,
        maxWidth: layout.large
      })}
    >
      Paste a URL, get clean Markdown with its metadata.
      <br /> Ready for LLMs, RAG pipelines and AI agents.
    </Caption>
  </Flex>
)

/* ─── Explanation ────────────────────────────────────── */

const Explanation = () => (
  <Container
    as='section'
    id='why-choose'
    css={theme({
      alignItems: 'center',
      py: SECTION_VERTICAL_SPACING,
      bg: 'pinky'
    })}
  >
    <Subhead>Why use this free URL to markdown tool?</Subhead>
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', '1fr 1fr', '1fr 1fr 1fr'],
        gap: 3,
        pt: [4, 4, 5, 5],
        maxWidth: [layout.normal, layout.normal, layout.large, layout.large]
      })}
    >
      {REASON_TO_USE.map(({ title, description }) => (
        <UseCaseCard key={title}>
          <Caps as='h3' css={theme({ fontWeight: 'bold', pb: 2, fontSize: 1 })}>
            {title}
          </Caps>
          <Text css={theme({ fontSize: 1, color: 'black60', lineHeight: 2 })}>
            {description}
          </Text>
        </UseCaseCard>
      ))}
    </Box>
    <Caption
      css={theme({
        pt: [4, 4, 5, 5],
        px: [1, 1, 3, 3],
        maxWidth: layout.large
      })}
    >
      <Text css={theme({ fontSize: 3, color: 'black' })}>
        How can a web to markdown converter be free?
      </Text>
      <Text
        css={theme({ fontSize: 2, color: 'black80', lineHeight: 2, mt: 2 })}
      >
        This tool runs on the{' '}
        <Link href='/markdown'>Microlink Markdown API</Link>, the same
        infrastructure powering AI pipelines and content workflows at scale. You
        get enterprise-grade URL to markdown conversion at no cost.
      </Text>
    </Caption>
  </Container>
)

/* ─── Banner ─────────────────────────────────────────── */

const Banner = () => (
  <Block
    forwardedAs='section'
    id='pricing'
    flexDirection='column'
    css={theme({
      px: 4,
      maxHeight: '800px',
      py: SECTION_VERTICAL_SPACING,
      width: '100%',
      overflow: 'hidden',
      backgroundImage: `radial-gradient(
        circle at center right,
        #850ba7 0%,
        #850ba7 48%,
        #a31b91 48%,
        #a31b91 52%,
        #c12a78 52%,
        #c12a78 65%,
        #df3a61 65%,
        #df3a61 79%,
        #fd494a 79%,
        #fd494a 100%
      )`,
      borderTop: `${borders[1]} ${colors.white20}`,
      borderBottom: `${borders[1]} ${colors.white20}`
    })}
    blockOne={
      <Flex
        css={{
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <Subhead css={theme({ color: 'white' })}>
          Markdown API{' '}
          <span css={theme({ display: 'block', color: 'white60' })}>
            for developers
          </span>
        </Subhead>
      </Flex>
    }
    blockTwo={
      <Flex
        css={theme({
          pt: [4, 4, 5, 5],
          justifyContent: 'center',
          alignItems: 'flex-start',
          maxHeight: ['200px', '300px', '400px', '650px'],
          overflow: 'hidden'
        })}
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        <img
          css={theme({
            width: ['300px', '500px', '700px', '900px']
          })}
          src='/images/screenshot-tool-landing.png' // TODO: add the definitive landing image
          alt='Microlink landing API'
        />
      </Flex>
    }
  />
)

/* ─── API Docs Card ───────────────────────────────────── */

const MarkdownApiDocsCard = () => (
  <Container
    as='section'
    id='api-docs'
    css={theme({
      alignItems: 'center',
      maxWidth: [layout.normal, layout.normal, layout.large, layout.large],
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Box
      css={theme({
        width: '100%',
        p: [3, 4],
        borderRadius: 3,
        textAlign: 'center'
      })}
    >
      <Flex css={theme({ justifyContent: 'center', pb: 4 })}>
        <SectionIcon icon={Code} />
      </Flex>
      <Subhead>URL to Markdown API documentation</Subhead>
      <Caption
        css={theme({
          pt: 3,
          maxWidth: layout.normal,
          mx: 'auto'
        })}
      >
        Explore the URL to Markdown guide with interactive examples, HTML
        selectors, caching strategies, and ready-to-use code snippets.
      </Caption>
      <Flex
        css={theme({
          pt: [3, 3, 4, 4],
          justifyContent: 'center',
          gap: 3,
          flexWrap: 'wrap',
          fontSize: [2, 2, 3, 3]
        })}
      >
        <ArrowLink href='/docs/guides/content-conversion/url-to-markdown'>
          Getting started
        </ArrowLink>
      </Flex>
    </Box>
  </Container>
)

/* ─── Product Information (FAQ) ────────────────────────── */

const ProductInformation = () => (
  <Faq
    css={theme({
      fontSize: [1, 1, 1, 1],
      py: SECTION_VERTICAL_SPACING,
      bg: 'pinky',
      borderTop: `${borders[1]} ${colors.pinkest}`,
      borderBottom: `${borders[1]} ${colors.pinkest}`
    })}
    questions={[
      {
        question: 'Is this website to markdown converter free?',
        answer: (
          <>
            <div>
              Yes! You can convert up to{' '}
              <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;URLs per day</b> for free, with
              no credit card required. Free conversions include all features: ad
              blocking, HTML selectors, prerendering, inline editing, and
              download.
            </div>
            <div>
              Building an app or an AI agent? Use the{' '}
              <Link href='/markdown'>Markdown API</Link> with a developer API
              key to convert pages from your code.
            </div>
          </>
        )
      },
      {
        question: 'What content does the URL to markdown tool extract?',
        answer: (
          <>
            <div>
              The tool converts any web page to clean markdown, preserving
              headings, paragraphs, lists, links, images, code blocks, tables,
              and emphasis. It strips scripts, styles, and ads automatically,
              and puts the page content first, followed by the site’s footer
              links.
            </div>
            <div>
              By default, page metadata (title, description, URL, logo, and
              more) is included alongside the markdown to give LLMs extra
              context about the source. If you only need the raw content,
              uncheck <b>Include metadata</b> in the settings.
            </div>
            <div>
              Use an <b>HTML Selector</b> in Advanced options to target the
              article or documentation body. See the{' '}
              <Link href='/docs/guides/content-conversion/url-to-markdown#scope-noisy-pages'>
                Web page to Markdown guide
              </Link>{' '}
              for details.
            </div>
          </>
        )
      },
      {
        question: 'Can I target specific sections of a webpage?',
        answer: (
          <>
            <div>
              Absolutely. Open <b>Advanced options</b> and enter any HTML
              selector in the <b>HTML Selector</b> field, for example{' '}
              <code>article</code>, <code>.post-body</code>, or{' '}
              <code>#main-content</code>. All matching elements are joined
              automatically into one markdown output.
            </div>
          </>
        )
      },
      {
        question: 'How do I trim the markdown before it goes to an LLM?',
        answer: (
          <>
            <div>
              In the settings, uncheck <b>Include table of contents</b>,{' '}
              <b>Include images</b> or <b>Include link URLs</b>. Turning off
              link URLs keeps the link text. In <b>Advanced options</b>, add{' '}
              <b>Exclude selectors</b>, such as{' '}
              <code>nav, footer, .cookie-banner</code>, to remove those elements
              before conversion.
            </div>
            <div>
              The same options work in the API. See{' '}
              <Link href='/docs/guides/content-conversion/url-to-markdown#trim-the-markdown'>
                Trim the Markdown
              </Link>
              .
            </div>
          </>
        )
      },
      {
        question: 'How does it handle JavaScript-rendered pages?',
        answer: (
          <>
            <div>
              Enable <b>Wait for all the elements to load</b> in Advanced
              options. The tool renders the page in a real browser, waiting for
              every resource to finish before extracting content. This handles
              SPAs, client-side rendered frameworks, and lazy-loaded content.
            </div>
            <div>
              Learn more in the{' '}
              <Link href='/docs/guides/data-extraction/page-preparation#wait-for-dynamic-content'>
                page preparation guide
              </Link>
              .
            </div>
          </>
        )
      },
      {
        question: 'Can I edit the markdown before downloading?',
        answer: (
          <>
            <div>
              Yes. Click the <b>Edit</b> button to enter edit mode. You can
              modify, delete, or add content directly in the browser. Click{' '}
              <b>Save</b> to persist your changes. Edited conversions are marked
              in your history.
            </div>
            <div>
              Copy and download actions always use the latest saved version. If
              you have unsaved edits, the tool will prompt you before switching
              to another conversion.
            </div>
          </>
        )
      },
      {
        question: 'Does it keep a history of my conversions?',
        answer: (
          <>
            <div>
              Yes. Your last <b>20&nbsp;conversions</b> are saved in your
              browser's local storage. No account needed. Click any history item
              to reload the markdown, or use the copy and download buttons
              directly from the history card.
            </div>
            <div>
              History never expires and persists across sessions. Edited
              conversions are flagged so you can tell them apart.
            </div>
          </>
        )
      },
      {
        question: 'Can I integrate URL to markdown conversion into my app?',
        answer: (
          <>
            <div>
              Yes. This tool is built on the{' '}
              <Link href='/markdown'>Microlink Markdown API</Link>, which
              provides a simple REST endpoint. Integrate with any language:
              Node.js, Python, Ruby, or plain cURL.
            </div>
            <div>
              Use the <Link href='/integrations/sdk'>Microlink SDK</Link> for
              Node.js, or hit the API directly from any HTTP client. Check the{' '}
              <Link href='/docs/guides/data-extraction/delivery-and-response'>
                data delivery guide
              </Link>{' '}
              for response formats.
            </div>
          </>
        )
      },
      {
        question: 'How does caching work?',
        answer: (
          <>
            <div>
              Markdown responses are cached on our global CDN by default. Cached
              responses are served instantly and{' '}
              <b>don't count against your limit</b>. Cache lasts for
              24&nbsp;hours.
            </div>
            <div>
              Uncheck <b>Use cache</b> if you need fresh content from a
              frequently updated page. Read the{' '}
              <Link href='/docs/guides/data-extraction/delivery-and-response'>
                data delivery guide
              </Link>{' '}
              for advanced caching strategies.
            </div>
          </>
        )
      },
      {
        question: 'What does the "Include metadata" option do?',
        answer: (
          <>
            <div>
              When enabled (the default), each conversion returns page metadata
              (URL, title, description, logo, and other fields) alongside the
              markdown content. This gives an LLM richer context about the page
              it is reading, which improves summarization, citation, and
              retrieval accuracy.
            </div>
            <div>
              If you only need the raw markdown without extra context, uncheck{' '}
              <b>Include metadata</b> in the settings. It's a single click.
            </div>
          </>
        )
      }
    ]}
  />
)

/* ─── Page Head (SEO) ──────────────────────────────────── */

export const Head = () => (
  <Meta
    title='Free URL to Markdown Converter: Extract Clean Web Content'
    noSuffix
    description='Free and no login required online tool to convert any URL into structured Markdown. Page content first, ads removed. Copy, edit, or download instantly.'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/url-to-markdown',
        name: 'Website to Markdown Converter',
        description:
          'Free URL to markdown converter with page metadata, inline editing, ad blocking, HTML selectors, and JavaScript rendering support. Includes title, description, and logo for LLM context.',
        url: 'https://microlink.io/tools/url-to-markdown',
        applicationCategory: ['DeveloperApplication', 'UtilitiesApplication'],
        keywords: [
          'url to markdown',
          'webpage to markdown',
          'web to markdown',
          'link to md',
          'web page to markdown',
          'download url to markdown',
          'url to markdown converter'
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: `Free tier with ${KEYLESS_REQUESTS_PER_DAY} conversions per day`
        },
        featureList: [
          'Convert URL to markdown',
          'Edit markdown inline',
          'Copy to clipboard',
          'Download as .md file',
          'HTML selector targeting',
          'Ad and banner blocking',
          'JavaScript rendering',
          'Conversion history (20 entries)',
          'No login required'
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Is this website to markdown converter free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes! You can convert up to ${KEYLESS_REQUESTS_PER_DAY} URLs per day for free, with no credit card required. Free conversions include all features: ad blocking, HTML selectors, prerendering, inline editing, and download. Building an app or an AI agent? Use the Markdown API with a developer API key to convert pages from your code.`
            }
          },
          {
            '@type': 'Question',
            name: 'What content does the URL to markdown tool extract?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'The tool converts any web page to clean markdown, preserving headings, paragraphs, lists, links, images, code blocks, tables, and emphasis. By default, page metadata (title, description, URL, logo) is included alongside the markdown to give LLMs extra context. Uncheck "Include metadata" in the settings if you only need the raw content.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I target specific sections of a webpage?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Open Advanced options and enter any HTML selector, for example article, .post-body, or #main-content. All matching elements are joined automatically into one markdown output.'
            }
          },
          {
            '@type': 'Question',
            name: 'How do I trim the markdown before it goes to an LLM?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'In the settings, uncheck "Include table of contents", "Include images" or "Include link URLs". Turning off link URLs keeps the link text. In Advanced options, add "Exclude selectors", such as nav, footer, .cookie-banner, to remove those elements before conversion. The same options work in the API.'
            }
          },
          {
            '@type': 'Question',
            name: 'How does it handle JavaScript-rendered pages?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Enable "Wait for all the elements to load" in Advanced options. The tool renders the page in a real browser, waiting for every resource to finish before extracting content. This handles SPAs, client-side rendered frameworks, and lazy-loaded content.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I edit the markdown before downloading?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Click the Edit button to modify, delete, or add content directly in the browser. Click Save to persist your changes. Copy and download actions always use the latest saved version.'
            }
          },
          {
            '@type': 'Question',
            name: 'Does it keep a history of my conversions?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Your last 20 conversions are saved in your browser local storage. No account needed. Click any history item to reload the markdown, or use the copy and download buttons directly from the history card. History never expires.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I integrate URL to markdown conversion into my app?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. This tool is built on the Microlink Markdown API, which provides a simple REST endpoint. Integrate with any language: Node.js, Python, Ruby, or plain cURL. Use the Microlink SDK for Node.js, or hit the API directly from any HTTP client.'
            }
          }
        ]
      }
    ]}
  />
)

/* ─── Page Component ───────────────────────────────────── */

const UrlToMarkdownPage = () => (
  <Layout>
    <Hero />
    <MarkdownTool />
    <HowItWorks
      title='How to convert a web page to markdown'
      steps={HOW_IT_WORKS}
      variant='compact'
    />
    <Explanation />
    <UseCases
      title='Use cases for website to markdown conversion'
      caption='From AI agent workflows to content migration, converting web pages to markdown powers workflows across every team.'
      useCases={USE_CASES}
    />
    <Banner />
    <Features
      css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
      title={
        <Subhead css={{ width: '100%', textAlign: 'left' }}>
          URL to Markdown{' '}
          <span
            css={{
              display: 'block',
              color: '#fd494a',
              width: '100%',
              textAlign: 'left'
            }}
          >
            API for Automated Extraction.
          </span>
        </Subhead>
      }
      caption={
        <>
          No servers to maintain, no browsers to manage. Convert any URL to
          markdown at scale. Easy integration via{' '}
          <Link href='/markdown'>API</Link>.
        </>
      }
      features={FEATURES_LIST}
    />
    <MarkdownApiDocsCard />
    <ProductInformation />
  </Layout>
)

export default UrlToMarkdownPage
