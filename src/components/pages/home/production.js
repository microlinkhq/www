import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { theme, layout, SECTION_VERTICAL_SPACING } from 'theme'
import { HOME_CONTENT_WIDTH } from 'components/pages/home/catalog'
import { CAPACITY_REQUESTS_PER_MONTH } from 'helpers/capacity'
import { CDN_EDGES } from 'helpers/cdn-edges'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import FeatureIcon, {
  FEATURE_CARD_ATTRIBUTE
} from 'components/pages/home/feature-icons'

import React from 'react'

const FEATURES = [
  {
    icon: 'scale',
    title: 'Grows with you',
    description:
      'Capacity scales automatically with your traffic. One request or millions, a single script or a fleet of agents. No maintenance, no capacity planning on your side.'
  },
  {
    icon: 'edge',
    title: 'Served from the edge',
    description: `Responses come from ${CDN_EDGES} CDN edge locations close to your users, so requests stay quick anywhere in the world.`
  },
  {
    icon: 'developer',
    title: 'Developer and agent first',
    description:
      'Clear docs, predictable responses, an official Node.js SDK, and a plain HTTP API for every other language. Agents get the same API as tools through the MCP server.'
  },
  {
    icon: 'programmable',
    title: 'Fully programmable',
    description:
      'Simple options cover the common cases: wait for an element, render in dark mode, route through a proxy, record the page as video. Ads and known cookie banners are removed by default. Custom browser code covers everything else.'
  },
  {
    icon: 'cache',
    title: 'Built-in cache',
    description:
      'Run the same request twice and the result comes back in milliseconds from the edge. A single ttl parameter controls how fresh it needs to be.'
  },
  {
    icon: 'security',
    title: 'Secure by design',
    description:
      'Each request runs in its own browser context, destroyed after the response, over an encrypted connection. No cookies or storage shared between requests.'
  }
]

const Production = () => (
  <Box
    as='section'
    id='features'
    css={theme({
      bg: 'white',
      color: 'black',
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Box
      css={theme({
        maxWidth: layout.large,
        mx: 'auto',
        textAlign: 'center',
        px: 3
      })}
    >
      <Subhead variant='gradient'>Production-ready infrastructure</Subhead>

      <Caption
        forwardedAs='div'
        css={theme({
          mx: 'auto',
          pt: [3, 3, 4, 4]
        })}
      >
        From your first request to millions, the same infrastructure scales with
        you. Our record for a single customer is {CAPACITY_REQUESTS_PER_MONTH}{' '}
        requests in one month.
      </Caption>
    </Box>

    <Box
      css={theme({
        maxWidth: HOME_CONTENT_WIDTH,
        mx: 'auto',
        mt: 5,
        px: [3, 3, 4],
        pb: 5,
        display: 'grid',
        gap: 4,
        gridTemplateColumns: [
          '1fr',
          'repeat(2, minmax(0, 1fr))',
          'repeat(3, minmax(0, 1fr))'
        ]
      })}
    >
      {FEATURES.map(({ icon, title, description }) => (
        <Box
          key={title}
          {...{ [FEATURE_CARD_ATTRIBUTE]: true }}
          css={theme({
            bg: 'white',
            p: 4,
            border: 1,
            borderColor: 'gray2',
            borderRadius: 5,
            boxShadow: 2
          })}
        >
          <Flex
            css={theme({
              alignItems: 'center',
              justifyContent: 'center',
              height: '168px',
              mb: 3
            })}
          >
            <FeatureIcon name={icon} />
          </Flex>
          <Text
            as='h3'
            css={theme({
              fontSize: 2,
              fontWeight: 'bold',
              lineHeight: 0,
              color: 'black'
            })}
          >
            {title}
          </Text>
          <Text
            as='p'
            css={theme({ mt: 2, fontSize: 1, lineHeight: 2, color: 'black70' })}
          >
            {description}
          </Text>
        </Box>
      ))}
    </Box>
  </Box>
)

export default Production
