import { borders, colors, layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React, { useCallback, useState } from 'react'
import {
  Camera,
  Crosshair,
  Download,
  Globe,
  Maximize,
  Settings,
  SquareX,
  Zap
} from 'lucide-react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import Caption from 'components/patterns/Caption/Caption'
import { ToolHero } from 'components/pages/screenshot/tool/hero'
import {
  SCREENSHOT_EXTENSION_URL,
  ScreenshotExtensionBanner,
  ScreenshotExtensionPitch
} from 'components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import Faq from 'components/patterns/Faq/Faq'
import toPlainText from 'components/patterns/Faq/to-plain-text'
import Layout from 'components/patterns/Layout'

import { CDN_EDGES } from 'helpers/cdn-edges'

import {
  PanelSection,
  OptionLabel,
  IconCircle,
  UseCaseCard,
  OptionsPanelOuter,
  PreviewOuter,
  LAYOUT_PIVOT,
  FORMAT_OPTIONS,
  ScreenshotHistory,
  PreviewDisplay,
  ApiDocsCard
} from 'components/pages/screenshot'
import { GeneratePanel } from 'components/patterns/Tools/capture/GeneratePanel'
import { ToolSection } from 'components/patterns/Tools/capture/ToolSection'
import { useCaptureTool } from 'components/patterns/Tools/capture/use-capture-tool'
import { FULL_PAGE_CAPTURE } from 'components/pages/screenshot/tool/captures/full-page'
import {
  DEVICES,
  DEVICE_OPTIONS,
  getViewportWidth
} from 'components/pages/screenshot/tool/viewport/devices'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { FreeToolNote } from 'components/pages/screenshot/tool/free-tool-note'
import { HowItWorks } from 'components/pages/screenshot/tool/how-it-works'
import { ApiBanner } from 'components/pages/screenshot/tool/api-banner'
import { ApiFeatures } from 'components/pages/screenshot/tool/api-features'
import {
  SCREENSHOT_SETTINGS,
  SettingsSection
} from 'components/pages/screenshot/tool/settings'
import {
  SCREENSHOT_API_ANSWER,
  SCREENSHOT_CACHING_ANSWER
} from 'components/pages/screenshot/tool/faq-answers'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

/* ─── Page-specific Constants ────────────────────────────── */

const MAX_SCREENSHOT_PREVIEW_HEIGHT = 542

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
    description: 'Enter the full web address of the page you want to capture.'
  },
  {
    icon: Settings,
    title: 'Configure Options',
    description: 'Choose from desktop, tablet, or mobile viewports.'
  },
  {
    icon: Camera,
    title: 'Generate Full Page Screenshot',
    description: 'Click the button and wait a few seconds.'
  },
  {
    icon: Download,
    title: 'Download & Share',
    description: 'Save your complete page screenshot or share it with others.'
  }
]

const REASON_TO_USE = [
  {
    icon: Maximize,
    title: 'One Long Screenshot of the Entire Webpage',
    description: (
      <>
        Most screenshot tools only capture what's visible on screen. Our tool
        scrolls and renders the entire web page.
        <br />
        <br />
        Every section, every pixel, into a single high-resolution image. Whether
        it's a long landing page or an infinite-scroll blog, you get one long
        screenshot of the whole site. See the{' '}
        <Link href='/docs/guides/screenshot/customizing-output#full-page-screenshots'>
          customizing output guide
        </Link>{' '}
        for all capture options.
      </>
    )
  },
  {
    icon: SquareX,
    title: 'No Extension, No Install: 100% Online and Free',
    description: (
      <>
        This is a full page screenshot tool that works entirely in your browser.
        No Chrome extensions, no desktop apps, no sign-ups required to start.
        <br />
        <br />
        Capture any website for free. It's a full page screen capture online,
        with no hidden limits or trials.
      </>
    )
  },
  {
    icon: Crosshair,
    title: 'Pixel-Perfect at Any Resolution',
    description: (
      <>
        Need a full screen website screenshot at 1440px? 1920px? Custom
        dimensions?
        <br />
        <br />
        Choose your viewport width and get a crisp, accurate capture every time.
        Configure{' '}
        <Link href='/docs/guides/screenshot/browser-settings'>
          browser settings
        </Link>{' '}
        for device emulation and dark mode. Perfect for designers, QA teams, and
        agencies that need reliable web page screenshots.
      </>
    )
  },
  {
    icon: Zap,
    title: 'Blazing Fast, Zero Ads',
    description: (
      <>
        Our rendering engine captures full webpage screenshots in seconds, even
        for pages that are thousands of pixels tall.
        <br />
        <br />
        Automatically{' '}
        <Link href='/docs/guides/screenshot/page-interaction'>
          block ads and cookie banners
        </Link>{' '}
        before the rendering. No timeouts, no broken renders.
      </>
    )
  }
]

/* ─── Local Layout Overrides ────────────────────────────── */

const FullPageOptionsPanelOuter = styled(OptionsPanelOuter)`
  @media (min-width: ${LAYOUT_PIVOT}px) {
    min-height: 550px;
  }
`

const FullPagePreviewOuter = styled(PreviewOuter)`
  @media (min-width: ${LAYOUT_PIVOT}px) {
    min-height: 542px;
  }
`

/* ─── Options Panel ────────────────────────────────────── */

const OptionsPanel = props => {
  const { options, setOptions } = props
  const [viewportError, setViewportError] = useState('')

  const handleDeviceChange = useCallback(
    val => {
      const device = DEVICES[val]
      if (device) {
        setOptions(prev => ({
          ...prev,
          device: val,
          customWidth: String(device.width)
        }))
      }
    },
    [setOptions]
  )

  return (
    <GeneratePanel
      {...props}
      id='ws-url'
      example='metascraper.js.org'
      generateLabel='Generate screenshot'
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

        <Box css={theme({ pb: '12px' })}>
          <Flex css={theme({ alignItems: 'center', pt: 2 })}>
            <Box css={{ flex: 1, maxWidth: '140px' }}>
              <Input
                label='Width (px)'
                id='ws-width'
                type='number'
                inputMode='numeric'
                example='1920'
                value={options.customWidth}
                onChange={e => {
                  setOptions(prev => ({
                    ...prev,
                    customWidth: e.target.value,
                    device: 'custom'
                  }))
                  if (viewportError) setViewportError('')
                }}
                css={theme({ width: '100%', fontSize: 1 })}
              />
            </Box>
          </Flex>
          {viewportError && (
            <Text
              role='alert'
              css={theme({ color: 'fullscreen', fontSize: 0, pt: 1 })}
            >
              {viewportError}
            </Text>
          )}
        </Box>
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
      />
    </GeneratePanel>
  )
}

/* ─── Main Tool Section ────────────────────────────────── */

const ScreenshotTool = () => {
  const { panel, requested, preview, history } =
    useCaptureTool(FULL_PAGE_CAPTURE)

  return (
    <ToolSection history={<ScreenshotHistory {...history} />}>
      <FullPageOptionsPanelOuter>
        <OptionsPanel {...panel} />
      </FullPageOptionsPanelOuter>

      <FullPagePreviewOuter>
        <PreviewDisplay
          {...preview}
          signupSource='website-screenshot-full-page'
          viewportWidth={getViewportWidth(requested)}
          trackingVariant='full-page'
          maxPreviewHeight={MAX_SCREENSHOT_PREVIEW_HEIGHT}
          loadingText='Capturing full webpage screenshot'
          emptyText='Enter a URL and click Generate Screenshot'
          emptySubtext='Your full page screenshot will appear here'
        />
      </FullPagePreviewOuter>
    </ToolSection>
  )
}

/* ─── Hero Section ─────────────────────────────────────── */

const Hero = () => (
  <ToolHero
    title='Full page screenshot'
    caption='Paste a URL and get the whole page in one image, from header to footer.'
  />
)

/* ─── How It Works ─────────────────────────────────────── */

const HowItWorksSection = () => (
  <HowItWorks
    title='How to take a full page screenshot of any website'
    steps={HOW_IT_WORKS}
  >
    <FreeToolNote />
    <ScreenshotExtensionBanner
      title='Take a full page screenshot in Chrome'
      description={
        <ScreenshotExtensionPitch captures="full-page screenshots straight from Chrome's side panel" />
      }
    />
  </HowItWorks>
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
    <Subhead variant='gradient'>
      Why choose our full page screen capture tool?
    </Subhead>
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', '1fr 1fr', '1fr 1fr'],
        gap: 3,
        pt: [4, 4, 5, 5],
        maxWidth: [layout.normal, layout.normal, layout.large, layout.large]
      })}
    >
      {REASON_TO_USE.map(({ icon: Icon, title, description }) => (
        <UseCaseCard key={title}>
          {/* Mobile: inline icon as bullet */}
          <Flex
            css={theme({
              display: ['flex', 'flex', 'none', 'none'],
              alignItems: 'center',
              pb: 2,
              gap: '8px'
            })}
          >
            <Icon size={16} color={colors.black80} style={{ flexShrink: 0 }} />
            <Caps as='h3' css={theme({ fontWeight: 'bold', fontSize: 1 })}>
              {title}
            </Caps>
          </Flex>
          {/* Desktop: centered icon above title */}
          <Flex
            css={theme({
              display: ['none', 'none', 'flex', 'flex'],
              justifyContent: 'center',
              pb: 3
            })}
          >
            <IconCircle>
              <Icon size={24} color={colors.black80} />
            </IconCircle>
          </Flex>
          <Caps
            as='h3'
            css={theme({
              display: ['none', 'none', 'block', 'block'],
              fontWeight: 'bold',
              pb: 2,
              fontSize: 1,
              textAlign: 'center'
            })}
          >
            {title}
          </Caps>
          <Text css={theme({ fontSize: 1, color: 'black60', lineHeight: 2 })}>
            {description}
          </Text>
        </UseCaseCard>
      ))}
    </Box>
  </Container>
)

/* ─── Use Cases ───────────────────────────────────────── */

const USE_CASES = [
  {
    title: 'Designers & Agencies',
    content: (
      <>
        Capture full website screenshots for client presentations, design
        audits, and portfolio showcases.
        <br />
        <br />
        Save entire webpages as images in one step, with no stitching of
        screenshots by hand. Learn about{' '}
        <Link href='/docs/guides/screenshot/embedding'>
          embedding and delivery options
        </Link>
        .
      </>
    )
  },
  {
    title: 'QA & Development Teams',
    content: (
      <>
        Take full page screenshots across different viewports and resolutions to
        catch layout issues before launch.
        <br />
        <br />
        Create any kind of product, automation or integration with our{' '}
        <Link href='/screenshot'>screenshot API</Link>. Need to capture pages
        behind a login? See the{' '}
        <Link href='/docs/guides/screenshot/private-pages'>
          private pages guide
        </Link>
        .
      </>
    )
  },
  {
    title: 'Marketing & SEO Professionals',
    content: (
      <>
        Screenshot competitor landing pages, track design changes over time, or
        capture long web pages for reports.
        <br />
        <br />
        Get a snapshot of any entire website without ever visiting it. For quick
        viewport screenshots, try the{' '}
        <Link href='/tools/website-screenshot'>standard screenshot tool</Link>.
      </>
    )
  }
]

const UseCases = () => (
  <Container
    as='section'
    id='use-cases'
    css={theme({
      alignItems: 'center',
      maxWidth: [layout.normal, layout.normal, layout.large, layout.large],
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Subhead variant='gradient'>
      Who needs full page website screenshots?
    </Subhead>
    <Caption css={theme({ pt: [3, 3, 4, 4], maxWidth: layout.small })}>
      From design reviews to automated testing, website screenshots power
      workflows across every team.
    </Caption>
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', '1fr 1fr 1fr', '1fr 1fr 1fr'],
        gap: 3,
        pt: [4, 4, 5, 5],
        width: '100%'
      })}
    >
      {USE_CASES.map(({ title, content }) => (
        <Box
          key={title}
          css={theme({
            p: 4,
            border: 1,
            borderColor: 'black10',
            borderRadius: 3,
            bg: 'white'
          })}
        >
          <Caps as='h3' css={theme({ fontWeight: 'bold', pb: 3, fontSize: 1 })}>
            {title}
          </Caps>
          <Text
            css={theme({
              fontSize: 1,
              color: 'black60',
              lineHeight: 2
            })}
          >
            {content}
          </Text>
        </Box>
      ))}
    </Box>
  </Container>
)

/* ─── Product Information (FAQ) ────────────────────────── */

const FAQ_QUESTIONS = [
  {
    question: 'How do I take a full page screenshot in Chrome?',
    answer: (
      <>
        <div>
          Chrome has a built-in option. Open DevTools with Cmd+Option+I on Mac
          or Ctrl+Shift+I on Windows and Linux, open the command menu with
          Cmd+Shift+P or Ctrl+Shift+P, type <b>screenshot</b>, and pick{' '}
          <b>Capture full size screenshot</b>. Chrome saves the whole page as a
          PNG.
        </div>
        <div>
          Without DevTools, use the{' '}
          <Link rel='nofollow' href={SCREENSHOT_EXTENSION_URL}>
            Microlink screenshot extension for Chrome
          </Link>
          , or paste the URL in the tool above, which works in any browser.
        </div>
      </>
    )
  },
  {
    question: "What's the maximum screenshot size?",
    answer: (
      <>
        <div>
          On the screenshot tool, the maximum width goes up to 8000px. The
          height is not limited: it'll be as long as the page is. See the{' '}
          <Link href='/docs/guides/screenshot/browser-settings'>
            browser settings guide
          </Link>{' '}
          for viewport and device emulation options.
        </div>
      </>
    )
  },
  {
    question: 'Is this entire website screenshot tool really free?',
    answer: (
      <>
        <div>
          Yes! You can take up to{' '}
          <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;full page screenshots per day</b>{' '}
          for free, with no credit card required.
        </div>
        <div>
          Building an app or an AI agent? Use the{' '}
          <Link href='/screenshot'>Screenshot API</Link> with a developer API
          key to take screenshots from your code.
        </div>
      </>
    )
  },
  {
    question: "What's the quality of the screenshots?",
    answer: (
      <>
        <div>
          We always use the best quality settings for the full page screenshots.
          Then we compress the images to the smallest file size possible without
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
    question: 'Do you offer a screenshot API?',
    answer: SCREENSHOT_API_ANSWER
  },
  {
    question: 'How does caching work?',
    answer: SCREENSHOT_CACHING_ANSWER
  }
]

const CONTACT_QUESTION = {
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

const ProductInformation = () => (
  <Faq
    css={theme({
      fontSize: [1, 1, 1, 1],
      py: SECTION_VERTICAL_SPACING,
      bg: 'pinky',
      borderTop: `${borders[1]} ${colors.pinkest}`,
      borderBottom: `${borders[1]} ${colors.pinkest}`
    })}
    questions={[...FAQ_QUESTIONS, CONTACT_QUESTION]}
  />
)

/* ─── Page Head (SEO) ──────────────────────────────────── */

export const Head = () => (
  <Meta
    title='Full Page Screenshot'
    description='Take a full page screenshot of any website. Paste a URL and get one long image of the entire webpage, top to bottom. Free, no extension needed.'
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/website-screenshot/full-page',
        name: 'Microlink Full Page Screenshot Tool',
        description:
          'Take a full page screenshot of any website. Scrolls and renders the entire webpage into a single high-resolution image with customizable viewport width.',
        url: 'https://microlink.io/tools/website-screenshot/full-page',
        applicationCategory: ['DeveloperApplication', 'Tool'],
        keywords: [
          'complete page screenshot',
          'capture full page screenshot',
          'full page screenshot',
          'full website screenshot generator',
          'full site screenshot',
          'entire page screenshot',
          'free full page screen capture',
          'full length website screenshot'
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: `Free tier with ${KEYLESS_REQUESTS_PER_DAY} full page screenshots per day`
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ_QUESTIONS.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: toPlainText(answer)
          }
        }))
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
    <Explanation />
    <UseCases />
    <ApiBanner
      title='Need it at scale?'
      highlight='Use the Screenshot API'
      imageAlt='Microlink Screenshot API landing'
    />
    <ApiFeatures
      title='Automate full-page captures at scale'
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
