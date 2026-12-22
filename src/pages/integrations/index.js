import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import Layout from 'components/patterns/Layout'
import { Clients } from 'components/pages/integrations/clients'
import { DEVELOPER_TOOLS } from 'components/pages/integrations/developer-tools'
import { AgentAccess } from 'components/pages/integrations/agent-access'
import { AgentInstructions } from 'components/pages/integrations/agent-instructions'
import { AgentsFaq, FAQ_ITEMS } from 'components/pages/integrations/faq'
import { Hero } from 'components/pages/integrations/hero'
import { Reveal } from 'components/pages/integrations/reveal'
import { Tasks } from 'components/pages/integrations/tasks'
import { AGENT_CLIENTS } from 'helpers/agent-clients'
import { HUB_COPY } from 'helpers/integrations-manifest'
import { INTEGRATIONS_PATH, SITE_ORIGIN } from 'helpers/agent-setup'

const PAGE_URL = `${SITE_ORIGIN}${INTEGRATIONS_PATH}`

const LISTED = [
  ...AGENT_CLIENTS.map(({ label, covers, path }) => ({
    name: `Microlink for ${label}`,
    description: `Set up Microlink in ${covers}.`,
    path
  })),
  ...DEVELOPER_TOOLS.map(({ label, description, path }) => ({
    name: `Microlink ${label}`,
    description,
    path
  }))
]

export const Head = () => (
  <Meta
    title='MCP Connector for Claude, ChatGPT and AI Agents | Microlink'
    description='One MCP connector gives Claude, ChatGPT or any AI agent the live web: screenshots, Markdown, PDFs, search and data. Sign in once, no API key.'
    noSuffix
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${PAGE_URL}#collection`,
        name: 'Microlink integrations',
        description:
          'Connect Microlink to AI agents, your applications and your terminal.',
        url: PAGE_URL,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: LISTED.map(({ name, description, path }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name,
            description,
            url: `${SITE_ORIGIN}${path}`
          }))
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': PAGE_URL,
        name: 'Microlink MCP',
        description:
          'An MCP server that gives Claude, ChatGPT, and any AI client access to screenshots, PDFs, web scraping, markdown conversion, metadata, media extraction, Lighthouse audits, and structured Google search. One server URL, twenty-two product tools.',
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
    <AgentAccess />
    <Tasks />
    <AgentsFaq />
    <Reveal>
      <AgentInstructions copy={HUB_COPY} />
    </Reveal>
  </Layout>
)

export default IntegrationsPage
