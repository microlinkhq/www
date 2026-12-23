import { colors, layout, theme, transition } from 'theme'
import { Check } from 'lucide-react'
import { Chrome } from 'components/icons/Chrome'
import styled, { css } from 'styled-components'
import React from 'react'

import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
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
import {
  PDF_EXTENSION,
  SCREENSHOT_EXTENSION,
  SHARING_DEBUGGER_EXTENSION
} from 'components/patterns/ExtensionStory/store-listings'

import { trackEvent } from 'helpers/gtag'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { ENTRY_VOLUME } from 'helpers/pro-plans'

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

const InstallButton = ({ extension: { storeUrl, eventName }, ...props }) => (
  <Button
    as='a'
    href={storeUrl}
    target='_blank'
    rel='nofollow noopener noreferrer'
    onClick={() => trackEvent(eventName)}
    {...props}
  >
    Add to Chrome
  </Button>
)

const LandingLink = ({ extension }) => (
  <>
    {' '}
    <Link href={extension.href}>See everything it does</Link>.
  </>
)

const PricingNote = ({ extension: { apiHref, unit } }) => (
  <>
    {KEYLESS_REQUESTS_PER_DAY} {unit}/day included. Need serious volume?
    <br />
    <Link href={`${apiHref}#pricing`}>
      {`Upgrade for up to ${ENTRY_VOLUME} ${unit} per month`}
    </Link>
    .
  </>
)

const ExtensionBanner = ({
  extension,
  mockup: Mockup,
  title,
  description,
  highlights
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
            <LandingLink extension={extension} />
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
            <Mockup />
          </Box>
          <InstallButton extension={extension} css={theme({ width: '100%' })} />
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
          <PricingNote extension={extension} />
        </Text>
      </Box>
    </PromoCard>
  </Container>
)

const ChromeExtensionBanner = ({
  title = 'Convert websites to PDF right from Chrome',
  description,
  highlights = [
    'Up to 100 URLs per batch',
    'PDFs bundled in one ZIP',
    '24-hour PDF history',
    'No account needed'
  ]
}) => (
  <ExtensionBanner
    extension={PDF_EXTENSION}
    mockup={PdfExtensionMockup}
    title={title}
    description={description}
    highlights={highlights}
  />
)

export const ChromeExtensionBannerCompact = props => (
  <CompactCard {...props}>
    <Box css={{ flex: 1, minWidth: '260px' }}>
      <Text
        css={theme({
          fontSize: [2, 2, '20px', '20px'],
          fontWeight: 'bold',
          color: 'black'
        })}
      >
        Also available as a Chrome extension
      </Text>
      <Text
        css={theme({
          fontSize: '16px',
          color: 'black80',
          lineHeight: 2,
          pt: 1
        })}
      >
        Bulk convert up to 100&nbsp;URLs into PDFs from Chrome&apos;s side
        panel, every file bundled in one ZIP.
        <LandingLink extension={PDF_EXTENSION} />
      </Text>
    </Box>
    <InstallButton extension={PDF_EXTENSION} css={theme({ flexShrink: 0 })} />
  </CompactCard>
)

export const ScreenshotExtensionPitch = ({
  captures = "any page from Chrome's side panel",
  details = 'Capture, annotate, and download one page or up to 50 in bulk.'
}) => (
  <>
    Skip the tab switching: the <b>Microlink Web Page Screenshots</b> extension
    captures {captures}, powered by the same{' '}
    <Link href='/screenshot'>Screenshot API</Link> as this tool. {details}
  </>
)

export const ScreenshotExtensionBanner = ({
  title = 'Capture screenshots right from Chrome',
  description = <ScreenshotExtensionPitch />
}) => (
  <ExtensionBanner
    extension={SCREENSHOT_EXTENSION}
    mockup={ScreenshotExtensionMockup}
    title={title}
    description={description}
    highlights={[
      'Up to 50 URLs per batch',
      'Annotate before saving',
      'Social share frames',
      'No account needed'
    ]}
  />
)

export const SharingDebuggerExtensionBanner = () => (
  <ExtensionBanner
    extension={SHARING_DEBUGGER_EXTENSION}
    mockup={SharingDebuggerExtensionMockup}
    title='Debug sharing metadata right from Chrome'
    description={
      <>
        Skip the tab switching: the <b>Microlink Sharing Debugger</b> extension
        scores sharing and SEO metadata from Chrome&apos;s side panel, powered
        by the same <Link href='/metadata'>Metadata API</Link> as this tool.
        Preview link cards across 8&nbsp;platforms and copy ready-to-paste fix
        tags.
      </>
    }
    highlights={[
      '17 sharing & SEO checks',
      '8 platform previews',
      'Copy-ready fix tags',
      'No account needed'
    ]}
  />
)

export default ChromeExtensionBanner
