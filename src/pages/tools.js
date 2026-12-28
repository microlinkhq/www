import { layout, theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'

import Caption from 'components/patterns/Caption/Caption'
import Layout from 'components/patterns/Layout'
import CategorySection from 'components/patterns/Tools/CategorySection'
import { TOOLS, toolListItems } from 'components/patterns/Tools/toolCatalog'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { OFFER_CURRENCY } from 'helpers/schema-org'

export const Head = () => (
  <Meta
    title='Free Online Tools for Developers'
    description='A curated collection of free developer tools by Microlink. Screenshot generators, metadata debuggers, and more. No login required, except for the sitemap tool.'
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': 'https://microlink.io/tools',
        name: 'Microlink Developer Tools',
        description:
          'A curated collection of free developer tools. Screenshot generators, metadata debuggers, and more.',
        url: 'https://microlink.io/tools',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: toolListItems()
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: OFFER_CURRENCY,
          description: `Free tier with ${KEYLESS_REQUESTS_PER_DAY} conversions per day`
        }
      }
    ]}
  />
)

const ToolsPage = () => (
  <Layout>
    <Flex
      css={theme({
        flexDirection: 'column',
        alignItems: 'center'
      })}
    >
      <Flex
        css={{
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Heading>Microlink Tools</Heading>
        <Caption
          forwardedAs='h2'
          css={theme({
            pt: [2],
            px: [4, null, 0],
            maxWidth: layout.large
          })}
        >
          Free tools for screenshots, PDFs, Markdown, embeds, videos and more.
          Each runs on the Microlink API, built for apps and AI agents.
        </Caption>
        <Text
          as='p'
          css={theme({
            pt: 3,
            textAlign: 'center',
            maxWidth: layout.normal,
            px: [4, null, 0]
          })}
        >
          Every tool on this page is fully <b>functional</b>, completely{' '}
          <b>free</b>, and all but the sitemap tool require <b>no account</b>.
          Try them out and see firsthand how fast <b>Microlink</b> performs in
          real-world scenarios.
        </Text>
      </Flex>

      <Box
        css={theme({
          width: '100%',
          maxWidth: layout.large,
          px: [3, 3, 4, 4],
          pt: [4, null, 5]
        })}
      >
        {TOOLS.map(section => (
          <CategorySection key={section.category} {...section} />
        ))}
      </Box>

      <Box
        css={theme({
          width: '100%',
          maxWidth: layout.large,
          px: [3, 3, 4, 4],
          pb: [1, 1, 2, 2],
          pt: [3, null, 4],
          borderTop: 1,
          borderTopColor: 'black05',
          textAlign: 'center'
        })}
      >
        <Text
          as='p'
          css={theme({
            pt: [4, null, 5]
          })}
        >
          Build your own on the <Link href='/free'>free Microlink APIs</Link>.
          More tools are on the way.{' '}
          <Link href='mailto:hello@microlink.io'>Let&nbsp;us&nbsp;know</Link>{' '}
          what you'd like to see next.
        </Text>
      </Box>
    </Flex>
  </Layout>
)

export default ToolsPage
