import React from 'react'
import {
  Film as FilmIcon,
  MousePointerClick as MousePointerClickIcon
} from 'lucide-react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import ArrowLink from 'components/patterns/ArrowLink'
import Caption from 'components/patterns/Caption/Caption'
import {
  CapabilityIcon,
  TILE_DESCRIPTION_FONT_SIZE,
  TILE_TITLE_FONT_SIZE
} from 'components/pages/pricing/shared'
import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'

const ClockIcon = (
  <svg
    width='20'
    height='20'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <circle cx='12' cy='12' r='10' />
    <polyline points='12 6 12 12 16 14' />
  </svg>
)
const HeaderIcon = (
  <svg
    width='20'
    height='20'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <line x1='4' y1='9' x2='20' y2='9' />
    <line x1='4' y1='15' x2='20' y2='15' />
    <line x1='10' y1='3' x2='8' y2='21' />
    <line x1='16' y1='3' x2='14' y2='21' />
  </svg>
)
const ProxyIcon = (
  <svg
    width='20'
    height='20'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <circle cx='12' cy='12' r='10' />
    <line x1='2' y1='12' x2='22' y2='12' />
    <path d='M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z' />
  </svg>
)
const ShieldXIcon = (
  <svg
    width='20'
    height='20'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' />
    <line x1='9' y1='9' x2='15' y2='15' />
    <line x1='15' y1='9' x2='9' y2='15' />
  </svg>
)
const CAPABILITIES = [
  {
    icon: ClockIcon,
    title: 'Configurable cache (TTL)',
    description:
      'Tune cache lifetime per request. Cache hits are served from the edge and do not count against your quota.',
    href: '/features/ttl'
  },
  {
    icon: HeaderIcon,
    title: 'Custom HTTP headers',
    description:
      'Forward auth tokens, cookies, or any custom headers. Reach private dashboards, gated content, and authenticated APIs.',
    href: '/features/headers'
  },
  {
    icon: ProxyIcon,
    title: 'Automatic proxy resolution',
    description:
      'Bypass geo-restrictions and avoid IP blocks with rotating residential proxies. Pick the country, we handle the rest.',
    href: '/features/proxy'
  },
  {
    icon: ShieldXIcon,
    title: 'Adblock & cookie banners',
    description:
      'Strip ads, trackers, and consent banners automatically so screenshots and previews stay clean and consistent.',
    href: '/features/adblock'
  },
  {
    icon: <MousePointerClickIcon size={20} aria-hidden='true' />,
    title: 'Browser automation',
    description:
      'Click elements, scroll, wait for selectors, or run your own JavaScript before the page is captured.',
    href: '/features/automation'
  },
  {
    icon: <FilmIcon size={20} aria-hidden='true' />,
    title: 'Animated screenshots',
    description:
      'Record any page as an MP4 video to capture animations, transitions, and live content.',
    href: '/docs/api/parameters/screenshot/animated'
  }
]

const CapabilityTile = ({ icon, title, description, href }) => (
  <Flex
    css={theme({
      gap: 3,
      alignItems: 'flex-start',
      flex: [
        '1 1 100%',
        '1 1 100%',
        '1 1 calc(50% - 16px)',
        '1 1 calc(33.333% - 24px)'
      ],
      minWidth: 0
    })}
  >
    <CapabilityIcon>{icon}</CapabilityIcon>
    <Flex
      css={theme({ flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 })}
    >
      <Text
        css={theme({
          fontWeight: 'bold',
          fontSize: TILE_TITLE_FONT_SIZE,
          color: 'black',
          lineHeight: 1
        })}
      >
        {title}
      </Text>
      <Text
        css={theme({
          fontSize: TILE_DESCRIPTION_FONT_SIZE,
          color: 'black70',
          lineHeight: 2
        })}
      >
        {description}
      </Text>
      {href && (
        <Box css={theme({ pt: 1 })}>
          <ArrowLink
            href={href}
            css={theme({
              fontSize: [0, 0, 1, 1],
              fontWeight: 'bold'
            })}
          >
            Read the docs
          </ArrowLink>
        </Box>
      )}
    </Flex>
  </Flex>
)

const Capabilities = () => (
  <Container
    as='section'
    id='capabilities'
    css={theme({
      bg: 'white',
      maxWidth: '100%',
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 4, 4],
      alignItems: 'center'
    })}
  >
    <Box
      css={theme({
        textAlign: 'left',
        width: '100%',
        maxWidth: layout.large,
        pb: [4, 4, 5, 5]
      })}
    >
      <Subhead
        css={theme({
          textAlign: 'left'
        })}
      >
        Everything you need,
        <LineBreak />
        in <span css={theme({ color: 'secondary' })}>one API call</span>.
      </Subhead>
      <Caption
        forwardedAs='div'
        css={theme({
          pt: [3, 3, 4, 4],
          textAlign: 'left',
          maxWidth: layout.normal
        })}
      >
        Every plan, free included, unlocks proxy, headers and ttl. Pay for the
        volume you need, and paid plans add prompt and lift the free limits.
      </Caption>
    </Box>
    <Flex
      css={theme({
        width: '100%',
        maxWidth: layout.large,
        flexWrap: 'wrap',
        rowGap: [4, 4, 4, 5],
        columnGap: [0, 0, 4, 5]
      })}
    >
      {CAPABILITIES.map(cap => (
        <CapabilityTile key={cap.title} {...cap} />
      ))}
    </Flex>
  </Container>
)

export default Capabilities
