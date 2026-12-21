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

const ITEM_LIST = TOOLS.flatMap(section =>
  section.tools.map(tool => ({
    url: `https://microlink.io${tool.href}`,
    name: tool.title
  }))
)

export const Head = () => (
  <Meta
    title='Free Tools for Developers: No Credit Card Required'
    description='Free tools for developers: website screenshot generator, URL to PDF converter, URL to markdown, metadata debugger and more. No credit card, and no account except for the sitemap tool. Paste a URL and go.'
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': 'https://microlink.io/free-tools',
        name: 'Free Tools for Developers',
        description:
          'A collection of free tools for developers: website screenshot generator, URL to PDF converter, URL to markdown, metadata debugger and more. No account required, except for the sitemap tool.',
        url: 'https://microlink.io/free-tools',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: ITEM_LIST.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: item.url,
            name: item.name
          }))
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: 'Free tools, no credit card required'
        }
      }
    ]}
  />
)

const FreeToolsPage = () => (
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
        <Heading>Free Tools</Heading>
        <Caption
          forwardedAs='h2'
          css={theme({
            pt: [2],
            px: [4, null, 0],
            maxWidth: layout.large
          })}
        >
          Useful things you can do with a URL, right now, for free.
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
          Every tool below runs on the <b>Microlink API</b> and is free to use
          with <b>no credit card</b>, and all but the sitemap tool need{' '}
          <b>no sign up</b>. Paste a URL and get the result. They are the same
          primitives developers use programmatically: screenshots, PDFs,
          Markdown extraction, metadata and embeds.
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
          Need these as an API instead of a web page? Every tool here is one
          HTTP call. Read the{' '}
          <Link href='/docs/api/getting-started/overview'>documentation</Link>{' '}
          or see <Link href='/pricing'>pricing</Link> for higher volumes.
        </Text>
      </Box>
    </Flex>
  </Layout>
)

export default FreeToolsPage
