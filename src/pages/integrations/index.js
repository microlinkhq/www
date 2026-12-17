import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import Layout from 'components/patterns/Layout'
import { AgentInstructions } from 'components/pages/integrations/agent-instructions'
import { Catalog, INTEGRATIONS } from 'components/pages/integrations/catalog'
import { Clients } from 'components/pages/integrations/clients'
import { DEMO_VIDEO_URL } from 'components/pages/integrations/constants'
import { Demo } from 'components/pages/integrations/demo'
import { Examples } from 'components/pages/integrations/examples'
import { AgentsFaq, FAQ_ITEMS } from 'components/pages/integrations/faq'
import { AgentFeatures } from 'components/pages/integrations/features'
import { Hero } from 'components/pages/integrations/hero'
import { AGENT_CLIENTS } from 'helpers/agent-clients'
import { HUB_COPY } from 'helpers/integrations-manifest'
import { INTEGRATIONS_PATH, SITE_ORIGIN } from 'helpers/agent-setup'

const PAGE_URL = `${SITE_ORIGIN}${INTEGRATIONS_PATH}`

const absolute = href =>
  href.startsWith('http') ? href : `${SITE_ORIGIN}${href}`

const LISTED = [
  ...AGENT_CLIENTS.map(({ label, covers, path }) => ({
    name: `Microlink for ${label}`,
    description: `Set up Microlink in ${covers}.`,
    href: path
  })),
  ...INTEGRATIONS
]

export const Head = () => (
  <Meta
    title='Integrations: connect Microlink to Claude, ChatGPT, Perplexity and more'
    description='Connect Microlink to Claude, ChatGPT, Grok, Perplexity and any MCP client with one prompt. Sign in once, no API key. Plus the SDK, CLI, n8n and Zapier.'
    noSuffix
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${PAGE_URL}#collection`,
        name: 'Microlink integrations',
        description:
          'Connect Microlink to AI agents, applications, automation platforms, and your terminal.',
        url: PAGE_URL,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: LISTED.map(({ name, description, href }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name,
            description,
            url: absolute(href)
          }))
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': PAGE_URL,
        name: 'Microlink MCP',
        description:
          'An MCP server that gives Claude, ChatGPT, and any AI client access to screenshots, PDFs, web scraping, markdown conversion, metadata, media extraction, Lighthouse audits, and structured Google search. One server URL, twenty-one product tools.',
        url: PAGE_URL,
        applicationCategory: ['DeveloperApplication', 'API'],
        keywords: [
          'MCP server',
          'Model Context Protocol',
          'AI agent tools',
          'screenshot API MCP',
          'PDF generation MCP',
          'web to markdown MCP',
          'metadata extraction',
          'web scraping AI',
          'Claude MCP',
          'ChatGPT MCP',
          'Microlink MCP'
        ],
        about: [
          { '@type': 'Thing', name: 'Model Context Protocol' },
          { '@type': 'Thing', name: 'AI Agent Browser Automation' },
          { '@type': 'Thing', name: 'Screenshot API' },
          { '@type': 'Thing', name: 'PDF Generation' },
          { '@type': 'Thing', name: 'Web Scraping' },
          { '@type': 'Thing', name: 'Metadata Extraction' }
        ],
        provider: {
          '@type': 'Organization',
          '@id': 'https://microlink.io/about',
          name: 'Microlink',
          url: 'https://microlink.io'
        },
        isPartOf: {
          '@type': 'WebSite',
          '@id': 'https://microlink.io',
          url: 'https://microlink.io',
          name: 'Microlink'
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: 'Microlink MCP in action',
        description:
          'See how Claude and other AI agents use Microlink MCP to take screenshots, convert pages to markdown, and scrape structured data through natural language.',
        thumbnailUrl: 'https://cdn.microlink.io/logo/banner.jpeg',
        contentUrl: DEMO_VIDEO_URL,
        uploadDate: '2025-02-01',
        publisher: {
          '@type': 'Organization',
          name: 'Microlink',
          url: 'https://microlink.io'
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${PAGE_URL}#faq`,
        url: PAGE_URL,
        mainEntity: FAQ_ITEMS.map(({ question, text }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text }
        }))
      }
    ]}
  />
)

const IntegrationsPage = () => (
  <Layout>
    <Hero />
    <Clients />
    <Catalog />
    <Demo />
    <AgentFeatures />
    <Examples />
    <AgentsFaq />
    <AgentInstructions copy={HUB_COPY} />
  </Layout>
)

export default IntegrationsPage
