import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import Meta from 'components/elements/Meta/Meta'
import Heading from 'components/elements/Heading'
import Subhead from 'components/elements/Subhead'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'
import ArrowLink from 'components/patterns/ArrowLink'
import Layout from 'components/patterns/Layout'
import ListingGroup from 'components/pages/featured/ListingGroup'
import { LISTING_GROUPS, LISTINGS } from 'components/pages/featured/listings'
import React from 'react'

const PAGE_URL = 'https://microlink.io/featured'
const SUGGEST_LISTING_URL =
  'mailto:hello@microlink.io?subject=Microlink%20listing'

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  '@id': `${PAGE_URL}#itemlist`,
  name: 'Microlink featured on',
  url: PAGE_URL,
  numberOfItems: LISTINGS.length,
  itemListElement: LISTINGS.map(({ name, url }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    url
  }))
}

export const Head = () => (
  <Meta
    title='Featured on'
    description='Directories, API catalogs and roundups that list Microlink, the API to turn any URL into screenshots, PDFs, Markdown and metadata.'
    schemaType='CollectionPage'
    structured={structuredData}
  />
)

const Hero = () => (
  <Flex
    as='header'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <Heading>Featured on</Heading>
    <Caption
      forwardedAs='p'
      css={theme({ pt: [3, 3, 4, 4], px: 4, maxWidth: layout.small })}
    >
      The directories, API catalogs and roundups where developers find
      Microlink.
    </Caption>
  </Flex>
)

const SuggestListing = () => (
  <Flex
    as='section'
    aria-labelledby='suggest-listing-title'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      gap: 3,
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Subhead id='suggest-listing-title' forwardedAs='h2'>
      Listed somewhere else?
    </Subhead>
    <Text css={theme({ color: 'black60', maxWidth: layout.small })}>
      Send us the link and we will add it here.
    </Text>
    <ArrowLink href={SUGGEST_LISTING_URL}>Send a listing</ArrowLink>
  </Flex>
)

const FeaturedPage = () => (
  <Layout>
    <Flex
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        px: [3, 3, 4, 4]
      })}
    >
      <Hero />
      <Flex
        css={theme({
          flexDirection: 'column',
          alignItems: 'center',
          gap: [4, 4, 5, 5],
          width: '100%'
        })}
      >
        {LISTING_GROUPS.map(group => (
          <ListingGroup key={group.id} group={group} />
        ))}
      </Flex>
      <SuggestListing />
    </Flex>
  </Layout>
)

export default FeaturedPage
