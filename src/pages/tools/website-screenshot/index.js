import {
  borders,
  colors,
  theme,
  transition,
  space,
  SECTION_VERTICAL_SPACING
} from 'theme'
import React, { useState, useCallback } from 'react'
import { Camera, Globe, Settings, Download } from 'lucide-react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'

import { ToolHero } from 'components/pages/screenshot/tool/hero'
import { ScreenshotExtensionBanner } from 'components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import Faq from 'components/patterns/Faq/Faq'
import Layout from 'components/patterns/Layout'

import { CDN_EDGES } from 'helpers/cdn-edges'

import {
  PanelSection,
  OptionLabel,
  OptionsPanelOuter,
  PreviewOuter,
  PreviewDisplay,
  ApiDocsCard,
  ScreenshotHistory,
  FORMAT_OPTIONS,
  MOBILE_BP
} from 'components/pages/screenshot'
import { GeneratePanel } from 'components/patterns/Tools/capture/GeneratePanel'
import { ToolSection } from 'components/patterns/Tools/capture/ToolSection'
import { useCaptureTool } from 'components/patterns/Tools/capture/use-capture-tool'
import { STANDARD_CAPTURE } from 'components/pages/screenshot/tool/captures/standard'
import {
  DEVICES,
  DEVICE_OPTIONS,
  VIEWPORT_TOO_BIG,
  getViewport,
  isViewportTooBig
} from 'components/pages/screenshot/tool/viewport/devices'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { FreeToolNote } from 'components/pages/screenshot/tool/free-tool-note'
import { HowItWorks } from 'components/pages/screenshot/tool/how-it-works'
import { ApiBanner } from 'components/pages/screenshot/tool/api-banner'
import { ApiFeatures } from 'components/pages/screenshot/tool/api-features'
import { ReasonsToUse } from 'components/pages/screenshot/tool/reasons-to-use'
import {
  CheckboxField,
  SCREENSHOT_SETTINGS,
  SettingsSection
} from 'components/pages/screenshot/tool/settings'
import {
  SCREENSHOT_API_ANSWER,
  SCREENSHOT_CACHING_ANSWER
} from 'components/pages/screenshot/tool/faq-answers'
import { UseCases } from 'components/pages/screenshot/tool/use-cases'
import {
  getClosestAspectRatioOption,
  getHeightFromWidth,
  getWidthFromHeight,
  parseAspectRatio
} from 'components/pages/screenshot/tool/viewport/aspect-ratio'
import { ViewportField } from 'components/pages/screenshot/tool/viewport/viewport-field'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

/* ─── Constants ────────────────────────────────────────── */

const SOLID_COLORS = [
  '#000000',
  '#FFFFFF',
  '#FF057C',
  '#321575',
  '#4158D0',
  '#C850C0',
  '#FFCC70',
  '#667eea',
  '#f093fb',
  '#f5576c',
  '#4facfe',
  '#00f2fe'
]

const GRADIENT_PRESETS = [
  'linear-gradient(225deg, #FF057C 0%, #8D0B93 50%, #321575 100%)',
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(225deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(45deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(180deg, #C850C0 0%, #FFCC70 100%)',
  'linear-gradient(135deg, #4158D0 0%, #C850C0 50%, #FFCC70 100%)',
  'linear-gradient(225deg, #FF057C 0%, #4158D0 100%)',
  'linear-gradient(45deg, #8D0B93 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #f5576c 0%, #FFCC70 100%)',
  'linear-gradient(225deg, #321575 0%, #4facfe 100%)',
  'linear-gradient(180deg, #667eea 0%, #f093fb 100%)',
  'linear-gradient(135deg, #764ba2 0%, #C850C0 50%, #FF057C 100%)'
]

const FEATURES_LIST = [
  {
    title: 'Fast CDN Delivery',
    description: `Screenshots are served via a global CDN with ${CDN_EDGES} edge locations. Lightning-fast delivery anywhere in the world.`
  },
  {
    title: 'Smart Caching',
    description:
      "Automatic edge caching with configurable TTL. Cached responses are free and don't count against your plan."
  },
  {
    title: 'Zero-Config API',
    description:
      'Get started in minutes with a simple REST API. No browsers to manage, no infrastructure to maintain.'
  }
]

const HOW_IT_WORKS = [
  {
    icon: Globe,
    title: 'Enter URL',
    description: 'Paste any website address into the capture field above.'
  },
  {
    icon: Settings,
    title: 'Configure Options',
    description: 'Choose from desktop, tablet, or mobile viewports.'
  },
  {
    icon: Camera,
    title: 'Generate Screenshot',
    description: 'Click the button and wait a few seconds.'
  },
  {
    icon: Download,
    title: 'Download & Share',
    description: 'Save your screenshot to your device or share it with others.'
  }
]

const REASON_TO_USE = [
  {
    title: 'Fast Screen Capture',
    description: (
      <>
        Our advanced technology captures website screenshots as fast as
        possible. Whether you need a quick snapshot or bulk captures via API, we
        deliver <Link href='/benchmarks/screenshot-api'>speed and quality</Link>
        .
      </>
    )
  },
  {
    title: 'High-Resolution Website Images',
    description: (
      <>
        Get crystal-clear screenshots at any viewport size: mobile, tablet,
        desktop, or custom dimensions.{' '}
        <Link href='/docs/guides/screenshot/customizing-output'>
          Add custom backgrounds
        </Link>{' '}
        and choose from multiple formats.
      </>
    )
  },
  {
    title: 'No Installation Required',
    description:
      'Take web screenshots directly in your browser. No downloads, no plugins, no hassle. Just paste the URL and capture.'
  },
  {
    title: 'Free + No login',
    description: `Free screenshot tool with ${KEYLESS_REQUESTS_PER_DAY} screen captures per day. Every screenshot is clean and professional. No branding, overlays, or watermarks on your captured images.`
  },
  {
    title: 'Local Storage Support',
    description:
      'Save screenshots to your local storage for easy access. Access them for 24 hours so if you grab the perfect screenshot, you can come back and grab it again.'
  },
  {
    title: 'Block ads and banners',
    description: (
      <>
        Automatically block ads and cookie banners before the rendering. Get the
        cleanest screenshots possible. Learn more about{' '}
        <Link href='/docs/guides/screenshot/page-interaction'>
          page interaction options
        </Link>
        .
      </>
    )
  }
]

/* ─── Page-specific Styled Components ──────────────────── */

const ColorSwatch = styled(Box).withConfig({
  shouldForwardProp: prop => !['isActive'].includes(prop)
})`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  transition: box-shadow ${transition.short};

  ${({ isActive }) =>
    isActive ? `border: 2px solid ${colors.black80}` : null};

  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }

  @media (max-width: ${MOBILE_BP - 1}px) {
    width: 32px;
    height: 32px;
  }
`

const NativeColorPicker = styled.input.attrs({ type: 'color' })`
  width: 28px;
  height: 28px;
  min-width: 28px;
  padding: 0;
  border: 2px solid ${colors.black10};
  border-radius: 50%;
  cursor: pointer;
  background: none;
  -webkit-appearance: none;
  appearance: none;
  overflow: hidden;

  &::-webkit-color-swatch-wrapper {
    padding: 0;
  }

  &::-webkit-color-swatch {
    border: none;
    border-radius: 50%;
  }

  &::-moz-color-swatch {
    border: none;
    border-radius: 50%;
  }

  &:hover {
    border-color: ${colors.black20};
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }

  @media (max-width: ${MOBILE_BP - 1}px) {
    width: 44px;
    height: 44px;
    min-width: 44px;
  }
`

/* ─── Color Picker Component ──────────────────────────── */

const ColorPicker = ({ value, onChange, customHex, onCustomHexChange }) => {
  const hasCustomHex = customHex && customHex.length > 0

  const nativePickerValue =
    hasCustomHex && /^#?[0-9A-Fa-f]{6}$/.test(customHex)
      ? customHex.startsWith('#')
        ? customHex
        : `#${customHex}`
      : '#000000'

  const handlePresetClick = preset => {
    onChange(preset)
    onCustomHexChange('')
  }

  return (
    <Box css={theme({ pt: 1 })}>
      <OptionLabel as='span' id='solid-colors-label'>
        Solid colors
      </OptionLabel>
      <Flex
        role='group'
        aria-labelledby='solid-colors-label'
        css={{ flexWrap: 'wrap', gap: space[2] }}
      >
        {SOLID_COLORS.map(color => (
          <ColorSwatch
            key={color}
            role='button'
            tabIndex={0}
            aria-label={`Select color ${color}`}
            isActive={!hasCustomHex && value === color}
            style={{ background: color }}
            onClick={() => handlePresetClick(color)}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handlePresetClick(color)
              }
            }}
          />
        ))}
      </Flex>

      <OptionLabel as='span' css={theme({ pt: 3 })} id='gradients-label'>
        Gradients
      </OptionLabel>
      <Flex
        role='group'
        aria-labelledby='gradients-label'
        mb={2}
        css={{ flexWrap: 'wrap', gap: space[2] }}
      >
        {GRADIENT_PRESETS.map(grad => (
          <ColorSwatch
            key={grad}
            role='button'
            tabIndex={0}
            aria-label='Select gradient'
            isActive={!hasCustomHex && value === grad}
            style={{ background: grad }}
            onClick={() => handlePresetClick(grad)}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handlePresetClick(grad)
              }
            }}
          />
        ))}
      </Flex>

      <OptionLabel as='span' css={theme({ pt: 2 })} id='custom-color-label'>
        Custom color
      </OptionLabel>
      <Flex
        aria-labelledby='custom-color-label'
        css={theme({ alignItems: 'center', gap: 2, pt: 2 })}
      >
        <NativeColorPicker
          value={nativePickerValue}
          onChange={e => onCustomHexChange(e.target.value)}
          aria-label='Pick a custom color'
        />
        <Input
          label='Hex color'
          placeholder='e.g., #FF057C'
          value={customHex}
          onChange={e => onCustomHexChange(e.target.value.trim())}
          spellCheck={false}
          autoComplete='off'
          maxLength={7}
          labelCss={{ flex: 1, minWidth: 0 }}
          css={theme({ width: '100%', fontFamily: 'mono', fontSize: 1 })}
        />
      </Flex>
    </Box>
  )
}

/* ─── Options Panel ────────────────────────────────────── */

const OptionsPanel = props => {
  const { options, setOptions } = props
  const [viewportError, setViewportError] = useState('')

  const checkViewport = () => {
    const isTooBig = isViewportTooBig(options)
    setViewportError(isTooBig ? VIEWPORT_TOO_BIG : '')
    return !isTooBig
  }

  const handleDeviceChange = useCallback(
    val => {
      const device = DEVICES[val]
      if (device) {
        setOptions(prev => ({
          ...prev,
          device: val,
          aspectRatio: getClosestAspectRatioOption(device.width, device.height),
          customWidth: String(device.width),
          customHeight: String(device.height)
        }))
      }
    },
    [setOptions]
  )

  const handleAspectRatioChange = useCallback(
    nextAspectRatio => {
      setOptions(prev => {
        const width = Number(prev.customWidth)
        const height = Number(prev.customHeight)
        const ratio = parseAspectRatio(nextAspectRatio)

        if (Number.isFinite(width) && width > 0) {
          return {
            ...prev,
            aspectRatio: nextAspectRatio,
            customHeight: getHeightFromWidth(width, ratio),
            device: 'custom'
          }
        }

        if (Number.isFinite(height) && height > 0) {
          return {
            ...prev,
            aspectRatio: nextAspectRatio,
            customWidth: getWidthFromHeight(height, ratio),
            device: 'custom'
          }
        }

        return {
          ...prev,
          aspectRatio: nextAspectRatio,
          device: 'custom'
        }
      })
      if (viewportError) setViewportError('')
    },
    [setOptions, viewportError]
  )

  return (
    <GeneratePanel
      {...props}
      id='ws-url'
      example='unavatar.io'
      generateLabel='Generate screenshot'
      canSubmit={checkViewport}
    >
      <PanelSection>
        <Box css={theme({ pb: '12px' })}>
          <OptionLabel as='span'>Device</OptionLabel>
          <SegmentedControl
            name='Device'
            options={DEVICE_OPTIONS}
            value={options.device}
            onChange={handleDeviceChange}
          />
        </Box>

        <ViewportField
          options={options}
          setOptions={setOptions}
          viewportError={viewportError}
          setViewportError={setViewportError}
          handleAspectRatioChange={handleAspectRatioChange}
        />

        <CheckboxField label='Capture entire page'>
          <input
            type='checkbox'
            checked={options.fullPage}
            disabled={options.overlayEnabled}
            onChange={e => {
              const checked = e.target.checked
              setOptions(prev => ({
                ...prev,
                fullPage: checked,
                overlayEnabled: checked ? false : prev.overlayEnabled
              }))
            }}
          />
        </CheckboxField>
      </PanelSection>
      <PanelSection>
        <Box>
          <OptionLabel as='span'>Format</OptionLabel>
          <SegmentedControl
            name='Format'
            options={FORMAT_OPTIONS}
            value={options.type}
            onChange={val => setOptions(prev => ({ ...prev, type: val }))}
          />
        </Box>
      </PanelSection>
      <SettingsSection
        title='Advanced'
        settings={SCREENSHOT_SETTINGS}
        options={options}
        setOptions={setOptions}
      >
        <Box>
          <CheckboxField label='Add background color'>
            <input
              type='checkbox'
              checked={options.overlayEnabled}
              disabled={options.fullPage}
              onChange={e => {
                const checked = e.target.checked
                setOptions(prev => ({
                  ...prev,
                  overlayEnabled: checked,
                  fullPage: checked ? false : prev.fullPage
                }))
              }}
            />
          </CheckboxField>

          {options.overlayEnabled && (
            <Box css={theme({ pt: 1, pl: 0 })}>
              <ColorPicker
                value={options.overlayBackground}
                onChange={val => {
                  setOptions(prev => ({ ...prev, overlayBackground: val }))
                }}
                customHex={options.overlayCustomHex}
                onCustomHexChange={val => {
                  setOptions(prev => ({ ...prev, overlayCustomHex: val }))
                }}
              />
            </Box>
          )}
        </Box>
      </SettingsSection>
    </GeneratePanel>
  )
}

/* ─── Main Tool Section ────────────────────────────────── */

const ScreenshotTool = () => {
  const { panel, requested, preview, history } =
    useCaptureTool(STANDARD_CAPTURE)
  const viewport = getViewport(requested)

  return (
    <ToolSection history={<ScreenshotHistory {...history} />}>
      <OptionsPanelOuter>
        <OptionsPanel {...panel} />
      </OptionsPanelOuter>

      <PreviewOuter>
        <PreviewDisplay
          {...preview}
          viewportWidth={viewport.width}
          viewportHeight={viewport.height}
        />
      </PreviewOuter>
    </ToolSection>
  )
}

/* ─── Hero Section ─────────────────────────────────────── */

const Hero = () => (
  <ToolHero
    title='Website screenshot generator'
    caption='Paste a URL and get a PNG or JPEG of the page, on desktop, tablet or mobile.'
  />
)

/* ─── How It Works ─────────────────────────────────────── */

const HowItWorksSection = () => (
  <HowItWorks
    title='How to take a high quality screenshot of a website'
    steps={HOW_IT_WORKS}
    stepTitleWeight='regular'
  >
    <FreeToolNote />
    <ScreenshotExtensionBanner />
  </HowItWorks>
)

/* ─── Use Cases ───────────────────────────────────────── */

const USE_CASES = [
  {
    title: 'For Web Designers',
    items: [
      'Create portfolio screenshots of live websites',
      'Add the screenshots to AI tools to turn them in HTML',
      'Generate client approval mockups instantly',
      'Capture responsive layouts across devices'
    ],
    link: {
      href: '/docs/guides/screenshot/browser-settings',
      alt: 'Browser settings guide for device emulation',
      text: 'Learn about device emulation'
    }
  },
  {
    title: 'For Digital Marketers',
    items: [
      'Screenshot competitor websites for analysis',
      'Create case study visuals with before/after shots',
      'Capture landing pages for ad compliance records',
      'Generate social media preview images'
    ],
    link: {
      href: '/docs/guides/screenshot/embedding',
      alt: 'Embedding guide for screenshot delivery',
      text: 'Learn about embedding'
    }
  },
  {
    title: 'For Developers',
    items: [
      'Screenshot webpages for bug reports',
      'Automate visual regression testing via API',
      'Capture site states at specific timestamps',
      'Generate previews of multiple websites without effort'
    ],
    link: {
      href: '/screenshot',
      alt: 'Screenshot API',
      text: 'Explore the Screenshot API'
    }
  }
]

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
        question: 'Is this website screenshot tool really free?',
        answer: (
          <>
            <div>
              Yes! You can take up to{' '}
              <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;screenshots per day</b> for
              free, with no credit card required. Free screenshots include all
              features: full-page capture, device emulation, overlays, and
              multiple formats.
            </div>
            <div>
              Building an app or an AI agent? Use the{' '}
              <Link href='/screenshot'>Screenshot API</Link> with a developer
              API key to take screenshots from your code.
            </div>
          </>
        )
      },
      {
        question: "What's the maximum screenshot size?",
        answer: (
          <>
            <div>
              On the screenshot tool, the maximum resolution area goes up to
              8000px. Even if the preview shows a smaller area, the actual
              screenshot will be the full size.
            </div>
            <div>
              On the API, there's no maximum size limit. You can take
              screenshots of any size you need. See the{' '}
              <Link href='/docs/guides/screenshot/browser-settings'>
                browser settings guide
              </Link>{' '}
              for viewport and device emulation options.
            </div>
          </>
        )
      },
      {
        question: "What's the quality of the screenshots?",
        answer: (
          <>
            <div>
              We always use the best quality settings for the screenshots. Then
              we compress the images to the smallest file size possible without
              losing quality. Learn about all the available options in the{' '}
              <Link href='/docs/guides/screenshot/customizing-output'>
                customizing output guide
              </Link>
              .
            </div>
          </>
        )
      },
      {
        question: 'Can I integrate this into my application?',
        answer: SCREENSHOT_API_ANSWER
      },
      {
        question: 'How does caching work?',
        answer: SCREENSHOT_CACHING_ANSWER
      },
      {
        question: 'Any question or issue?',
        answer: (
          <>
            <span>
              Check our{' '}
              <Link href='/docs/guides/screenshot/troubleshooting'>
                troubleshooting guide
              </Link>{' '}
              for common fixes, or reach us at:{' '}
              <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link>
            </span>
          </>
        )
      }
    ]}
  />
)

/* ─── Page Head (SEO) ──────────────────────────────────── */

export const Head = () => (
  <Meta
    title='Website Screenshot Generator'
    description='Generate high-quality website screenshots from any URL. Free, no-login online screen capture tool powered by a fast, reliable, and high resolution API.'
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/website-screenshot',
        name: 'Microlink Website Screenshot Tool',
        description:
          'Capture high-quality screenshots of any webpage with full-page support, device emulation, overlays, and multiple formats.',
        url: 'https://microlink.io/tools/website-screenshot',
        applicationCategory: ['DeveloperApplication', 'Tool'],
        keywords: [
          'website screenshot tool',
          'webpage capture',
          'take web screenshot',
          'website screenshot generator',
          'responsive screenshot',
          'screen capture site',
          'web page screen capture online'
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: `Free tier with ${KEYLESS_REQUESTS_PER_DAY} screenshots per day`
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Is this website screenshot tool really free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes! You can take up to ${KEYLESS_REQUESTS_PER_DAY} screenshots per day for free, with no credit card required. Free screenshots include all features: full-page capture, device emulation, overlays, and multiple formats. Building an app or an AI agent? Use the Screenshot API with a developer API key to take screenshots from your code.`
            }
          },
          {
            '@type': 'Question',
            name: "What's the maximum screenshot size?",
            acceptedAnswer: {
              '@type': 'Answer',
              text: "On the screenshot tool, the maximum resolution area goes up to 8000px. On the API, there's no maximum size limit. You can take screenshots of any size you need."
            }
          },
          {
            '@type': 'Question',
            name: "What's the quality of the screenshots?",
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'We always use the best quality settings for the screenshots. Then we compress the images to the smallest file size possible without losing quality.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I integrate this into my application?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Absolutely. The tool is built on the Microlink Screenshot API, which provides a simple REST endpoint. Integrate with any language: Node.js, Python, Ruby, or plain cURL. Use the Microlink SDK for Node.js, or hit the API directly from any HTTP client.'
            }
          }
        ]
      }
    ]}
  />
)

/* ─── Page Component ───────────────────────────────────── */

const WebsiteScreenshotPage = () => (
  <Layout>
    <Hero />
    <ScreenshotTool />
    <HowItWorksSection />
    <ReasonsToUse
      title='Why choose our free screenshot tool?'
      reasons={REASON_TO_USE}
    />
    <UseCases
      title='Use cases for website screen capture'
      caption='From design reviews to automated testing, website screenshots power workflows across every team.'
      useCases={USE_CASES}
    />
    <ApiBanner
      title='Need it at scale?'
      highlight='Use the Screenshot API'
      imageAlt='Microlink Screenshot API landing'
    />
    <ApiFeatures
      title='Automate captures at scale'
      highlight='with no infrastructure to run.'
      features={FEATURES_LIST}
    />
    <ApiDocsCard
      title='Screenshot API documentation'
      description='Explore the full Screenshot API reference with interactive examples and ready-to-use code snippets in several languages.'
    />
    <ProductInformation />
  </Layout>
)

export default WebsiteScreenshotPage
