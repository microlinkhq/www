import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import Layout from 'components/patterns/Layout'
import { clientById } from 'helpers/agent-clients'
import { MCP_SERVER_URL, SITE_HOST } from 'helpers/agent-setup'

import { AgentInstructions } from './agent-instructions'
import { ClientHero } from './client-hero'
import { ClientSteps } from './client-steps'
import { OtherClients } from './other-clients'
import { plainText } from './rich-text'

const pageUrl = client => `https://${SITE_HOST}${client.path}`

export const clientMeta = client => ({
  title: `Microlink for ${client.label}: MCP setup, no API key`,
  description: `Connect Microlink to ${client.label} in one step and sign in once, no API key. Then screenshot, read and extract data from any URL right in ${client.label}.`
})

const howTo = client => ({
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  '@id': `${pageUrl(client)}#steps`,
  name: `Set up Microlink in ${client.label}`,
  url: pageUrl(client),
  tool: [{ '@type': 'HowToTool', name: client.label }],
  supply: [{ '@type': 'HowToSupply', name: MCP_SERVER_URL }],
  step: client.steps.map((text, index) => ({
    '@type': 'HowToStep',
    position: index + 1,
    text: plainText(text)
  }))
})

export const ClientHead = ({ id }) => {
  const client = clientById(id)
  return <Meta {...clientMeta(client)} noSuffix structured={[howTo(client)]} />
}

export const ClientPage = ({ id }) => {
  const client = clientById(id)
  return (
    <Layout>
      <ClientHero client={client} />
      <ClientSteps client={client} />
      <AgentInstructions clients={[client]} />
      <OtherClients client={client} />
    </Layout>
  )
}
