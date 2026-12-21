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
import { TOOLS } from 'components/patterns/Tools/toolCatalog'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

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
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              url: 'https://microlink.io/tools/website-screenshot',
              name: 'Website Screenshot Generator'
            },
            {
              '@type': 'ListItem',
              position: 2,
              url: 'https://microlink.io/tools/website-screenshot/full-page',
              name: 'Full Page Screenshot'
            },
            {
              '@type': 'ListItem',
              position: 3,
              url: 'https://microlink.io/tools/website-screenshot/bulk',
              name: 'Bulk Screenshots'
            },
            {
              '@type': 'ListItem',
              position: 4,
              url: 'https://microlink.io/tools/website-screenshot/mobile',
              name: 'Mobile Screenshot'
            },
            {
              '@type': 'ListItem',
              position: 5,
              url: 'https://microlink.io/tools/sharing-debugger',
              name: 'Sharing Debugger'
            },
            {
              '@type': 'ListItem',
              position: 6,
              url: 'https://microlink.io/tools/sitemap',
              name: 'Sitemap URLs'
            },
            {
              '@type': 'ListItem',
              position: 7,
              url: 'https://microlink.io/tools/website-to-pdf',
              name: 'Website to PDF'
            },
            {
              '@type': 'ListItem',
              position: 8,
              url: 'https://microlink.io/tools/website-to-pdf/bulk',
              name: 'Bulk PDF'
            },
            {
              '@type': 'ListItem',
              position: 9,
              url: 'https://microlink.io/tools/url-to-markdown',
              name: 'URL to Markdown'
            },
            {
              '@type': 'ListItem',
              position: 10,
              url: 'https://microlink.io/tools/embed-url',
              name: 'Embed URL'
            },
            {
              '@type': 'ListItem',
              position: 11,
              url: 'https://microlink.io/tools/video-downloader',
              name: 'Video Downloader'
            },
            {
              '@type': 'ListItem',
              position: 12,
              url: 'https://microlink.io/tools/html-to-image',
              name: 'HTML to Image'
            },
            {
              '@type': 'ListItem',
              position: 13,
              url: 'https://microlink.io/tools/tweet-screenshot',
              name: 'Tweet Screenshot'
            },
            {
              '@type': 'ListItem',
              position: 14,
              url: 'https://microlink.io/tools/linkedin-post-inspector',
              name: 'LinkedIn Post Inspector'
            },
            {
              '@type': 'ListItem',
              position: 15,
              url: 'https://microlink.io/tools/design-md',
              name: 'DESIGN.md Generator'
            }
          ]
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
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
          More tools are on the way.{' '}
          <Link href='mailto:hello@microlink.io'>Let&nbsp;us&nbsp;know</Link>{' '}
          what you'd like to see next.
        </Text>
      </Box>
    </Flex>
  </Layout>
)

export default ToolsPage
