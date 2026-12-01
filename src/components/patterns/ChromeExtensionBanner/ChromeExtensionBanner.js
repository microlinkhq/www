import { colors, layout, theme, transition } from 'theme'
import { Check } from 'lucide-react'
import { Chrome } from 'components/icons/Chrome'
import styled, { css } from 'styled-components'
import React from 'react'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'

import {
  PdfExtensionMockup,
  ScreenshotExtensionMockup,
  SharingDebuggerExtensionMockup
} from 'components/patterns/ExtensionStory/mockups'

import { trackEvent } from 'helpers/gtag'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

export const PDF_EXTENSION_URL =
  'https://chromewebstore.google.com/detail/microlink-website-to-pdf/ljffiabcijcclcicihhjmoibjjnlkdon'

export const SCREENSHOT_EXTENSION_URL =
  'https://chromewebstore.google.com/detail/microlink-web-page-screen/lcoeiekhoinlbhknghmmjfoaklkfpjhc'

export const SHARING_DEBUGGER_EXTENSION_URL =
  'https://chromewebstore.google.com/detail/microlink-sharing-debugge/dbdnofdiilddkpnplkfififcmiincnln'

export const PDF_LANDING_PATH = '/extensions/chrome/website-pdf'

export const SCREENSHOT_LANDING_PATH = '/extensions/chrome/website-screenshot'

export const SHARING_DEBUGGER_LANDING_PATH =
  '/extensions/chrome/sharing-debugger'

const cardBase = css`
  ${theme({
    width: '100%',
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    overflow: 'hidden'
  })}
  background: linear-gradient(120deg, #ffffff 0%, #fdfaff 60%, #fff5fa 100%);
  transition: box-shadow ${transition.short};

  @media (prefers-reduced-motion: no-preference) {
    @media (hover: hover) and (pointer: fine) {
      transition: box-shadow ${transition.short}, transform ${transition.short};

      &:hover {
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        transform: translateY(-1px);
      }
    }
  }
`

const PromoCard = styled(Flex)`
  ${cardBase}
  ${theme({ flexDirection: 'column', p: [3, 3, 4, 4] })}
`

const CompactCard = styled(Flex)`
  ${cardBase}
  ${theme({
    flexDirection: ['column', 'column', 'row', 'row'],
    alignItems: ['flex-start', 'flex-start', 'center', 'center'],
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 3,
    p: [3, 3, 4, 4]
  })}
`

export const ChromeChip = styled(Flex)`
  ${theme({
    alignItems: 'center',
    gap: 2,
    py: 1,
    px: 2,
    border: 1,
    borderColor: 'black10',
    borderRadius: 2,
    bg: 'white',
    width: 'fit-content'
  })}
`

const installButtonBase = css`
  ${theme({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    py: '12px',
    px: 4,
    borderRadius: 2,
    fontSize: 1,
    fontFamily: 'sans',
    fontWeight: 'bold'
  })}
  box-sizing: border-box;
  color: white;
  background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%);
  box-shadow: 0 4px 14px 0 rgba(236, 72, 153, 0.39);
  text-decoration: none;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity ${transition.short}, box-shadow ${transition.short};

  @media (prefers-reduced-motion: no-preference) {
    transition: opacity ${transition.short}, transform ${transition.short},
      box-shadow ${transition.short};

    &:active {
      transform: scale(0.97);
      box-shadow: 0 2px 8px 0 rgba(236, 72, 153, 0.3);
    }
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      opacity: 0.92;
      box-shadow: 0 6px 20px 0 rgba(236, 72, 153, 0.45);
      color: white;
    }
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

const InstallButton = styled('a')`
  ${installButtonBase}
  width: 100%;
`

export const InstallButtonInline = styled('a')`
  ${installButtonBase}
  flex-shrink: 0;
`

const DEFAULT_TITLE = 'Convert websites to PDF right from Chrome'

const DEFAULT_HIGHLIGHTS = [
  'Up to 100 URLs per batch',
  'PDFs bundled in one ZIP',
  '24-hour PDF history',
  'No account needed'
]

const DEFAULT_PRICING_NOTE = (
  <>
    {KEYLESS_REQUESTS_PER_DAY} conversions/day included — need serious volume?
    <br />
    <Link href='/pdf#pricing'>
      Upgrade for up to 46,000 conversions per month
    </Link>
    .
  </>
)

const ChromeExtensionBanner = ({
  title = DEFAULT_TITLE,
  description,
  highlights = DEFAULT_HIGHLIGHTS,
  href = PDF_EXTENSION_URL,
  landingHref = PDF_LANDING_PATH,
  mockup = <PdfExtensionMockup />,
  pricingNote = DEFAULT_PRICING_NOTE,
  buttonLabel = "Add to Chrome — it's free",
  eventName = 'pdf extension install',
  target = '_blank',
  rel = 'nofollow noopener noreferrer',
  ...props
}) => (
  <Container
    as='section'
    id='chrome-extension'
    css={theme({
      maxWidth: layout.normal,
      px: [3, 3, 0, 0],
      pt: [3, 3, 4, 4],
      pb: [2, 2, 3, 3]
    })}
    {...props}
  >
    <PromoCard>
      <Flex
        css={theme({
          flexDirection: ['column', 'column', 'row', 'row'],
          alignItems: ['flex-start', 'flex-start', 'center', 'center'],
          gap: [3, 3, 4, 5]
        })}
      >
        <Box css={{ flex: 1, minWidth: 0 }}>
          <ChromeChip>
            <Chrome size={14} color={colors.black80} />
            <Caps css={theme({ fontSize: 0, fontWeight: 'bold' })}>
              Chrome extension
            </Caps>
          </ChromeChip>
          <Text
            as='h2'
            css={theme({
              fontSize: [3, 3, '24px', '24px'],
              fontWeight: 'bold',
              color: 'black',
              pt: 3
            })}
          >
            {title}
          </Text>
          <Text
            css={theme({
              fontSize: '16px',
              color: 'black80',
              lineHeight: 2,
              pt: 2
            })}
          >
            {description}
            {landingHref && (
              <>
                {' '}
                <Link href={landingHref}>See everything it does</Link>.
              </>
            )}
          </Text>
          <Box
            css={theme({
              display: 'grid',
              gridTemplateColumns: ['1fr', '1fr 1fr', '1fr 1fr', '1fr 1fr'],
              gap: [2, 2, 2, 2],
              pt: 3
            })}
          >
            {highlights.map(highlight => (
              <Flex
                key={highlight}
                css={theme({ alignItems: 'center', gap: 1 })}
              >
                <Check
                  size={14}
                  color={colors.close}
                  style={{ flexShrink: 0 }}
                />
                <Text css={theme({ fontSize: 0, color: 'black80' })}>
                  {highlight}
                </Text>
              </Flex>
            ))}
          </Box>
        </Box>
        <Flex
          css={theme({
            flexShrink: 0,
            flexDirection: 'column',
            gap: 3,
            width: ['100%', '100%', '280px', '280px']
          })}
        >
          <Box css={theme({ display: ['none', 'none', 'block', 'block'] })}>
            {mockup}
          </Box>
          <InstallButton
            href={href}
            target={target}
            rel={rel}
            onClick={() => trackEvent(eventName)}
          >
            <Chrome size={18} style={{ flexShrink: 0 }} />
            {buttonLabel}
          </InstallButton>
        </Flex>
      </Flex>
      <Box
        css={theme({
          mt: [3, 3, 4, 4],
          pt: [3, 3, 4, 4],
          borderTop: 1,
          borderColor: 'black10'
        })}
      >
        <Text
          css={theme({
            fontSize: [0, 0, 1, 1],
            color: 'black60',
            lineHeight: 2,
            textAlign: 'center'
          })}
        >
          {pricingNote}
        </Text>
      </Box>
    </PromoCard>
  </Container>
)

/* ─── Compact variant ────────────────────────────────────
   Slim, single-row version of the banner for spots that
   already sit inside a busy section (e.g. the /pdf
   playground). Shares the card, chip, and gradient button
   with the full banner, without the mockup, highlights, or
   pricing footer. */

const COMPACT_DEFAULT_TITLE = 'Also available as a Chrome extension'

const COMPACT_DEFAULT_DESCRIPTION = (
  <>
    Bulk convert up to 100&nbsp;URLs into PDFs from Chrome&apos;s side panel —
    every file bundled in one ZIP.
  </>
)

export const ChromeExtensionBannerCompact = ({
  title = COMPACT_DEFAULT_TITLE,
  description = COMPACT_DEFAULT_DESCRIPTION,
  href = PDF_EXTENSION_URL,
  landingHref = PDF_LANDING_PATH,
  buttonLabel = "Add to Chrome — it's free",
  eventName = 'pdf extension install',
  ...props
}) => (
  <CompactCard {...props}>
    <Box css={{ flex: 1, minWidth: '260px' }}>
      <Text
        css={theme({
          fontSize: [2, 2, '20px', '20px'],
          fontWeight: 'bold',
          color: 'black'
        })}
      >
        {title}
      </Text>
      <Text
        css={theme({
          fontSize: '16px',
          color: 'black80',
          lineHeight: 2,
          pt: 1
        })}
      >
        {description}
        {landingHref && (
          <>
            {' '}
            <Link href={landingHref}>See everything it does</Link>.
          </>
        )}
      </Text>
    </Box>
    <InstallButtonInline
      href={href}
      target='_blank'
      rel='nofollow noopener noreferrer'
      onClick={() => trackEvent(eventName)}
    >
      <Chrome size={18} style={{ flexShrink: 0 }} />
      {buttonLabel}
    </InstallButtonInline>
  </CompactCard>
)

/* ─── Screenshot preset ──────────────────────────────────
   Same banner, pre-filled with the Web Page Screenshots
   extension's store URL, mockup, highlights, and pricing
   note. Screenshot tool pages render this and only override
   the description (and title on the bulk page). */

const SCREENSHOT_DEFAULT_TITLE = 'Capture screenshots right from Chrome'

export const ScreenshotExtensionPitch = ({
  captures = "any page from Chrome's side panel",
  details = 'Capture, annotate, and download — single or up to 50 in bulk.'
}) => (
  <>
    Skip the tab switching — the <b>Microlink Web Page Screenshots</b> extension
    captures {captures}, powered by the same{' '}
    <Link href='/screenshot'>Screenshot API</Link> as this tool. {details}
  </>
)

const SCREENSHOT_DEFAULT_HIGHLIGHTS = [
  'Up to 50 URLs per batch',
  'Annotate before saving',
  'Social share frames',
  'No account needed'
]

const SCREENSHOT_PRICING_NOTE = (
  <>
    {KEYLESS_REQUESTS_PER_DAY} screenshots/day included — need serious volume?
    <br />
    <Link href='/screenshot#pricing'>
      Upgrade for up to 46,000 screenshots per month
    </Link>
    .
  </>
)

export const ScreenshotExtensionBanner = ({
  title = SCREENSHOT_DEFAULT_TITLE,
  description = <ScreenshotExtensionPitch />,
  highlights = SCREENSHOT_DEFAULT_HIGHLIGHTS,
  ...props
}) => (
  <ChromeExtensionBanner
    title={title}
    description={description}
    highlights={highlights}
    href={SCREENSHOT_EXTENSION_URL}
    landingHref={SCREENSHOT_LANDING_PATH}
    mockup={<ScreenshotExtensionMockup />}
    pricingNote={SCREENSHOT_PRICING_NOTE}
    eventName='screenshot extension install'
    {...props}
  />
)

const SHARING_DEBUGGER_DEFAULT_TITLE =
  'Debug sharing metadata right from Chrome'

const SHARING_DEBUGGER_DEFAULT_DESCRIPTION = (
  <>
    Skip the tab switching — the <b>Microlink Sharing Debugger</b> extension
    scores sharing and SEO metadata from Chrome&apos;s side panel, powered by
    the same <Link href='/metadata'>Metadata API</Link> as this tool. Preview
    link cards across 8&nbsp;platforms and copy ready-to-paste fix tags.
  </>
)

const SHARING_DEBUGGER_DEFAULT_HIGHLIGHTS = [
  '17 sharing & SEO checks',
  '8 platform previews',
  'Copy-ready fix tags',
  'No account needed'
]

const SHARING_DEBUGGER_PRICING_NOTE = (
  <>
    {KEYLESS_REQUESTS_PER_DAY} checks/day included — need serious volume?
    <br />
    <Link href='/metadata#pricing'>
      Upgrade for up to 46,000 checks per month
    </Link>
    .
  </>
)

export const SharingDebuggerExtensionBanner = ({
  title = SHARING_DEBUGGER_DEFAULT_TITLE,
  description = SHARING_DEBUGGER_DEFAULT_DESCRIPTION,
  highlights = SHARING_DEBUGGER_DEFAULT_HIGHLIGHTS,
  ...props
}) => (
  <ChromeExtensionBanner
    title={title}
    description={description}
    highlights={highlights}
    href={SHARING_DEBUGGER_EXTENSION_URL}
    landingHref={SHARING_DEBUGGER_LANDING_PATH}
    mockup={<SharingDebuggerExtensionMockup />}
    pricingNote={SHARING_DEBUGGER_PRICING_NOTE}
    eventName='sharing debugger extension install'
    {...props}
  />
)

export default ChromeExtensionBanner
