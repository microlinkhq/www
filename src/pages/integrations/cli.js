import React from 'react'

import Box from 'components/elements/Box'
import Meta from 'components/elements/Meta/Meta'
import Hero from 'components/pages/cli/hero'
import { CLI_VERSION } from 'components/pages/cli/shared'
import Layout from 'components/patterns/Layout'

import { theme } from 'theme'
import { OFFER_CURRENCY } from 'helpers/schema-org'

export const Head = () => (
  <Meta
    title='CLI'
    description='Use the Microlink API from your terminal. Install microlink.io, pass any URL or product subcommand, inspect pretty JSON, cache status, and timing.'
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Microlink CLI',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'macOS, Linux, Windows',
        description:
          'Command-line interface for interacting with the Microlink API from a terminal.',
        url: 'https://microlink.io/integrations/cli',
        downloadUrl: 'https://www.npmjs.com/package/microlink.io',
        softwareVersion: CLI_VERSION,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: OFFER_CURRENCY
        }
      }
    ]}
  />
)

const CliPage = () => (
  <Layout>
    <Box css={theme({ bg: 'white' })}>
      <Hero />
    </Box>
  </Layout>
)

export default CliPage
