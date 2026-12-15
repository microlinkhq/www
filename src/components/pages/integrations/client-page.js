import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import Layout from 'components/patterns/Layout'
import { clientById } from 'helpers/agent-clients'
import { SITE_ORIGIN } from 'helpers/agent-setup'
import { CAPABILITIES, LISTING_ONE_LINER } from 'helpers/mcp-listing'

import { AgentInstructions } from './agent-instructions'
import { ClientAccess } from './client-access'
import { ClientCapabilities } from './client-capabilities'
import { ClientExamples } from './client-examples'
import { ClientHero } from './client-hero'
import { OtherClients } from './other-clients'

const pageUrl = client => `${SITE_ORIGIN}${client.path}`

export const clientMeta = client => ({
  title: `Microlink for ${client.label}: MCP setup, no API key`,
  description: `Let ${client.label} use the web: ${LISTING_ONE_LINER} Sign in, no API key.`
})

const application = client => ({
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  '@id': `${pageUrl(client)}#app`,
  name: `Microlink for ${client.label}`,
  description: clientMeta(client).description,
  url: pageUrl(client),
  applicationCategory: 'DeveloperApplication',
  operatingSystem: client.label,
  featureList: CAPABILITIES.map(({ name }) => name),
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  provider: { '@type': 'Organization', name: 'Microlink', url: SITE_ORIGIN }
})

export const ClientHead = ({ id }) => {
  const client = clientById(id)
  return (
    <Meta {...clientMeta(client)} noSuffix structured={[application(client)]} />
  )
}

export const ClientPage = ({ id }) => {
  const client = clientById(id)
  return (
    <Layout>
      <ClientHero client={client} />
      <ClientCapabilities />
      <ClientExamples client={client} />
      <ClientAccess />
      <AgentInstructions clients={[client]} url={pageUrl(client)} />
      <OtherClients client={client} />
    </Layout>
  )
}
