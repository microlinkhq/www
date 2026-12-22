import { borders, colors, layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'
import { Camera, Download, Settings, Smartphone } from 'lucide-react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import Caption from 'components/patterns/Caption/Caption'
import { ToolHero } from 'components/pages/screenshot/tool/hero'
import {
  ScreenshotExtensionBanner,
  ScreenshotExtensionPitch
} from 'components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import Faq from 'components/patterns/Faq/Faq'
import Layout from 'components/patterns/Layout'

import { CDN_EDGES } from 'helpers/cdn-edges'

import {
  PanelSection,
  OptionLabel,
  OptionsPanelOuter,
  PreviewOuter,
  UseCaseCard,
  PreviewDisplay,
  ScreenshotHistory,
  ApiDocsCard,
  FORMAT_OPTIONS,
  MOBILE_BP
} from 'components/pages/screenshot'
import { GeneratePanel } from 'components/patterns/Tools/capture/GeneratePanel'
import { ToolSection } from 'components/patterns/Tools/capture/ToolSection'
import { useCaptureTool } from 'components/patterns/Tools/capture/use-capture-tool'
import {
  MOBILE_CAPTURE,
  PHONE_DEVICES,
  getPhoneViewport
} from 'components/pages/screenshot/tool/captures/mobile'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { FreeToolNote } from 'components/pages/screenshot/tool/free-tool-note'
import { HowItWorks } from 'components/pages/screenshot/tool/how-it-works'
import { ApiBanner } from 'components/pages/screenshot/tool/api-banner'
import { ApiFeatures } from 'components/pages/screenshot/tool/api-features'
import {
  SCREENSHOT_SETTINGS,
  SettingCheckbox,
  SettingsSection
} from 'components/pages/screenshot/tool/settings'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

/* ─── Constants ────────────────────────────────────────── */

const PortraitIcon = () => <Smartphone size={14} aria-hidden='true' />

const LandscapeIcon = () => (
  <Smartphone
    size={14}
    aria-hidden='true'
    style={{ transform: 'rotate(90deg)' }}
  />
)

const ORIENTATION_OPTIONS = [
  { value: 'portrait', label: 'Portrait', icon: PortraitIcon },
  { value: 'landscape', label: 'Landscape', icon: LandscapeIcon }
]

const FEATURES_LIST = [
  {
    title: 'Real Device Viewports',
    description:
      'Emulate exact CSS viewport dimensions of popular smartphones (iPhone, Samsung Galaxy, and Pixel). Accurate mobile rendering without owning the hardware.'
  },
  {
    title: 'Instant Mobile Captures',
    description: `Mobile screenshots are generated in seconds and served via a global CDN with ${CDN_EDGES} edge locations. Cached responses are free.`
  },
  {
    title: 'Mobile Screenshot API',
    description:
      'Automate mobile screenshots at scale with a simple REST API. Pass any viewport, device flag, and orientation. No headless browser setup required.'
  }
]

const HOW_IT_WORKS = [
  {
    icon: Smartphone,
    title: 'Choose a Phone',
    description: 'Select from the most popular smartphones to emulate.'
  },
  {
    icon: Settings,
    title: 'Configure Options',
    description: 'Choose portrait or landscape, full page capture, and more.'
  },
  {
    icon: Camera,
    title: 'Generate Mobile Screenshot',
    description: 'Click the button and wait a few seconds.'
  },
  {
    icon: Download,
    title: 'Download & Share',
    description:
      'Save your mobile screenshot to your device or share it with others.'
  }
]

const REASON_TO_USE = [
  {
    title: 'Accurate Mobile Emulation',
    description: (
      <>
        Emulate real phone viewports for pixel-perfect mobile screenshots.
        Choose from the latest iPhones, Samsung Galaxy, and Google Pixel
        devices. See all{' '}
        <Link href='/docs/guides/screenshot/browser-settings'>
          browser settings
        </Link>{' '}
        for device emulation options.
      </>
    )
  },
  {
    title: 'Portrait & Landscape',
    description: (
      <>
        Capture screenshots in both orientations. Toggle between portrait and
        landscape mode to see exactly how your site looks on mobile. Learn about{' '}
        <Link href='/docs/guides/screenshot/customizing-output'>
          output customization
        </Link>{' '}
        for format and quality options.
      </>
    )
  },
  {
    title: 'Full Page Capture',
    description: (
      <>
        Capture the entire scrollable page, not just what's visible. Perfect for
        reviewing complete mobile layouts and long-scrolling content. Need
        desktop full page? Try the{' '}
        <Link href='/tools/website-screenshot/full-page'>
          full page screenshot tool
        </Link>
        .
      </>
    )
  },
  {
    title: 'Free + No login',
    description: `Free mobile screenshot tool with ${KEYLESS_REQUESTS_PER_DAY} screen captures per day. Every screenshot is clean and professional. No branding, overlays, or watermarks.`
  },
  {
    title: 'Local Storage Support',
    description: (
      <>
        Save screenshots to your local storage for easy access. Access them for
        24 hours so if you grab the perfect screenshot, you can come back and
        grab it again. Learn about{' '}
        <Link href='/docs/guides/screenshot/caching-and-performance'>
          caching strategies
        </Link>
        .
      </>
    )
  },
  {
    title: 'Block ads and banners',
    description: (
      <>
        Automatically{' '}
        <Link href='/docs/guides/screenshot/page-interaction'>
          block ads and cookie banners
        </Link>{' '}
        before the rendering. Get the cleanest mobile screenshots possible.
      </>
    )
  }
]

/* ─── Styled (mobile-specific) ──────────────────────────── */

const StyledSelect = styled.select`
  ${theme({
    width: '100%',
    fontFamily: 'sans',
    fontSize: 1,
    px: 2,
    py: '10px',
    borderRadius: '6px',
    border: 1,
    borderColor: 'black10',
    color: 'black80'
  })}
  background: white;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 32px;

  &:focus {
    outline: none;
    border-color: ${colors.link};
    box-shadow: 0 0 0 1px ${colors.link};
  }

  &:focus-visible {
    outline: none;
  }

  @media (max-width: ${MOBILE_BP - 1}px) {
    min-height: 44px;
  }
`

/* ─── Options Panel ────────────────────────────────────── */

const OptionsPanel = props => {
  const { options, setOptions } = props

  return (
    <GeneratePanel
      {...props}
      id='ws-url'
      example='browserless.js.org'
      generateLabel='Generate screenshot'
    >
      <PanelSection>
        <Box css={theme({ pb: '12px' })}>
          <OptionLabel as='span'>Phone</OptionLabel>
          <StyledSelect
            id='ws-phone'
            value={options.phoneId}
            onChange={e =>
              setOptions(prev => ({ ...prev, phoneId: e.target.value }))}
            aria-label='Select phone model'
          >
            {PHONE_DEVICES.map(phone => (
              <option key={phone.id} value={phone.id}>
                {phone.label} ({phone.width}&times;{phone.height})
              </option>
            ))}
          </StyledSelect>
        </Box>

        <Box css={theme({ pb: '12px' })}>
          <OptionLabel as='span'>Orientation</OptionLabel>
          <SegmentedControl
            name='Orientation'
            options={ORIENTATION_OPTIONS}
            value={options.landscape ? 'landscape' : 'portrait'}
            onChange={val =>
              setOptions(prev => ({
                ...prev,
                landscape: val === 'landscape'
              }))}
          />
        </Box>

        <SettingCheckbox
          name='fullPage'
          label='Full page screenshot'
          options={options}
          setOptions={setOptions}
        />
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
  const { panel, requested, preview, history } = useCaptureTool(MOBILE_CAPTURE)
  const viewport = getPhoneViewport(requested)

  return (
    <ToolSection history={<ScreenshotHistory {...history} />}>
      <OptionsPanelOuter>
        <OptionsPanel {...panel} />
      </OptionsPanelOuter>

      <PreviewOuter>
        <PreviewDisplay
          {...preview}
          signupSource='website-screenshot-mobile'
          viewportWidth={viewport.width}
          viewportHeight={viewport.height}
          trackingVariant='mobile'
        />
      </PreviewOuter>
    </ToolSection>
  )
}

/* ─── Hero Section ─────────────────────────────────────── */

const Hero = () => (
  <ToolHero
    title='Mobile website screenshot'
    caption='See any website on an iPhone, Pixel or Galaxy, in portrait or landscape.'
  />
)

/* ─── How It Works ─────────────────────────────────────── */

const HowItWorksSection = () => (
  <HowItWorks
    title='How to take a mobile screenshot of any website'
    steps={HOW_IT_WORKS}
  >
    <FreeToolNote />
    <ScreenshotExtensionBanner
      description={
        <ScreenshotExtensionPitch
          captures="mobile-viewport screenshots from Chrome's side panel"
          details='Desktop, tablet, and mobile presets for one page or up to 50 in bulk.'
        />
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
    <Subhead variant='gradient'>Why choose our mobile screenshot tool?</Subhead>
    <Caption
      css={theme({
        pt: [3, 3, 4, 4],
        px: [1, 1, 3, 3],
        maxWidth: layout.large
      })}
    >
      Responsive design testing shouldn't require a drawer full of phones. Our
      tool lets you screenshot responsive website layouts across multiple device
      sizes in a single session.
    </Caption>
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', '1fr 1fr', '1fr 1fr 1fr'],
        gap: 3,
        pt: [3, 3, 4, 4],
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
  </Container>
)

/* ─── Use Cases ───────────────────────────────────────── */

const USE_CASES = [
  {
    title: 'Developers',
    content: (
      <>
        Capture visual regression bugs across device sizes before they reach
        production. A website screenshot mobile capture is the fastest way to
        document what went wrong and prove it's fixed.
        <br />
        <br />
        Need to capture pages behind a login? See the{' '}
        <Link href='/docs/guides/screenshot/private-pages'>
          private pages guide
        </Link>
        . For batch captures, try the{' '}
        <Link href='/tools/website-screenshot/bulk'>bulk screenshot tool</Link>.
      </>
    )
  },
  {
    title: 'Designers',
    content: (
      <>
        Verify that Figma-to-code handoffs look correct on real mobile
        viewports. Our screenshot mobile website output gives you a pixel-level
        source of truth.
        <br />
        <br />
        Learn about{' '}
        <Link href='/docs/guides/screenshot/embedding'>
          embedding and delivery
        </Link>{' '}
        to use mobile screenshots in your workflow.
      </>
    )
  },
  {
    title: 'Marketers and SEO',
    content: (
      <>
        Document landing page performance, track competitor changes, and build
        visual audit reports, all from a mobile screenshot online tool that
        requires no installs or configuration.
        <br />
        <br />
        Need desktop captures too? Use the{' '}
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
      Who uses a mobile website screenshot generator?
    </Subhead>
    <Caption
      css={theme({
        pt: [3, 3, 4, 4],
        px: [1, 1, 3, 3],
        maxWidth: layout.large
      })}
    >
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
        question: 'Is this mobile screenshot tool really free?',
        answer: (
          <>
            <div>
              Yes! You can take up to{' '}
              <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;mobile screenshots per day</b>{' '}
              for free, with no credit card required. Free screenshots include
              all features: phone emulation, full-page capture, portrait and
              landscape modes, and multiple formats.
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
        question: 'Which phones can I emulate?',
        answer: (
          <>
            <div>
              We support the most popular smartphones including iPhone 17 Pro
              Max, iPhone 17 Pro, iPhone 17, iPhone 17 Air, Samsung Galaxy S26
              Ultra, Samsung Galaxy S26, Samsung Galaxy A16, Samsung Galaxy A06,
              Google Pixel 10 Pro, Google Pixel 10 Pro XL, and Google Pixel 10.
            </div>
            <div>
              Each device uses its real CSS viewport dimensions for
              pixel-perfect mobile screenshots. See the{' '}
              <Link href='/docs/guides/screenshot/browser-settings'>
                browser settings guide
              </Link>{' '}
              for advanced device emulation via the API.
            </div>
            <div>
              <b>Need a custom size?</b> Use the{' '}
              <Link href='/tools/website-screenshot'>
                standard screenshot tool
              </Link>
              .
            </div>
          </>
        )
      },
      {
        question: 'Can I take landscape screenshots?',
        answer: (
          <>
            <div>
              Yes! Toggle between portrait and landscape orientation for any
              phone model. The viewport dimensions are automatically swapped to
              give you an accurate landscape view.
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
        question:
          'Can I screenshot a website in different mobile devices at the same time?',
        answer: (
          <>
            <div>
              The free tool handles one device at a time. For batch captures
              across multiple devices simultaneously, use our{' '}
              <Link href='/screenshot'>Screenshot API</Link> which supports any
              custom viewport or preset device in a single request. You can also
              try the{' '}
              <Link href='/tools/website-screenshot/bulk'>
                bulk screenshot tool
              </Link>
              . Check the{' '}
              <Link href='/docs/guides/screenshot/embedding'>
                embedding guide
              </Link>{' '}
              for delivery patterns.
            </div>
          </>
        )
      },
      {
        question:
          "What's the difference between a viewport screenshot and a full page capture?",
        answer: (
          <>
            <div>
              A viewport screenshot captures only the visible area of the screen
              (what you'd see without scrolling). A full page screen capture
              mobile screenshot stitches together the entire page from top to
              bottom, ideal for documenting long pages. Try the{' '}
              <Link href='/tools/website-screenshot/full-page'>
                full page screenshot tool
              </Link>{' '}
              for desktop full page captures.
            </div>
          </>
        )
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
    title='Mobile Website Screenshot'
    description='Take full page screen capture mobile screenshots of any website. Test responsive designs across real device sizes. Free online tool + Screenshot API.'
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/website-screenshot/mobile',
        name: 'Microlink Mobile Screenshot Tool',
        description:
          'Capture mobile screenshots of any website using real smartphone viewports. Supports iPhone, Samsung Galaxy, and Google Pixel devices with portrait and landscape modes.',
        url: 'https://microlink.io/tools/website-screenshot/mobile',
        applicationCategory: ['DeveloperApplication', 'Tool'],
        keywords: [
          'mobile website screenshot generator',
          'mobile screenshot of website',
          'screenshot responsive website',
          'website screenshot in different devices',
          'mobile website capture tool',
          'responsive design screenshot'
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: `Free tier with ${KEYLESS_REQUESTS_PER_DAY} mobile screenshots per day`
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Is this mobile screenshot tool really free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes! You can take up to ${KEYLESS_REQUESTS_PER_DAY} mobile screenshots per day for free, with no credit card required. Free screenshots include all features: phone emulation, full-page capture, portrait and landscape modes, and multiple formats. Building an app or an AI agent? Use the Screenshot API with a developer API key to take screenshots from your code.`
            }
          },
          {
            '@type': 'Question',
            name: 'Which phones can I emulate?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'We support the most popular smartphones including iPhone 17 Pro Max, iPhone 17 Pro, iPhone 17, iPhone 17 Air, Samsung Galaxy S26 Ultra, Samsung Galaxy S26, Samsung Galaxy A16, Samsung Galaxy A06, Google Pixel 10 Pro, Google Pixel 10 Pro XL, and Google Pixel 10. Each device uses its real CSS viewport dimensions for pixel-perfect mobile screenshots.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I take landscape screenshots?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes! Toggle between portrait and landscape orientation for any phone model. The viewport dimensions are automatically swapped to give you an accurate landscape view.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I screenshot a website in different mobile devices at the same time?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'The free tool handles one device at a time. For batch captures across multiple devices simultaneously, use the Microlink Screenshot API which supports any custom viewport or preset device in a single request.'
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
    <Explanation />
    <UseCases />
    <ApiBanner
      title='Screenshot API'
      highlight='for developers'
      imageAlt='Mobile Screenshot API for automated mobile captures'
    />
    <ApiFeatures
      title='Website Screenshot API'
      highlight='for Automated Captures.'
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
