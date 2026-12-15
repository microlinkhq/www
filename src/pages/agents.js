import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import Layout from 'components/patterns/Layout'
import { Clients } from 'components/pages/agents/clients'
import { DEMO_VIDEO_URL } from 'components/pages/agents/constants'
import { Demo } from 'components/pages/agents/demo'
import { Examples } from 'components/pages/agents/examples'
import { AgentsFaq, FAQ_ITEMS } from 'components/pages/agents/faq'
import { AgentFeatures } from 'components/pages/agents/features'
import { Hero } from 'components/pages/agents/hero'
import { AGENTS_PAGE_URL } from 'helpers/agent-setup'

export const Head = () => (
  <Meta
    title='Microlink for AI agents: MCP server for Claude, ChatGPT and Cursor'
    description='Connect Microlink to Claude, ChatGPT, Cursor, Codex and any MCP client in one step. Sign in once, no API key. Screenshots, PDFs, Markdown, metadata, scraping and search as twenty tools.'
    noSuffix
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': AGENTS_PAGE_URL,
        name: 'Microlink MCP',
        description:
          'An MCP server that gives Claude, Cursor, and any AI client access to screenshots, PDFs, web scraping, markdown conversion, metadata, media extraction, Lighthouse audits, and structured Google search. One server URL, twenty product tools.',
        url: AGENTS_PAGE_URL,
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
          'Cursor MCP',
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
        '@id': `${AGENTS_PAGE_URL}#faq`,
        url: AGENTS_PAGE_URL,
        mainEntity: FAQ_ITEMS.map(({ question, text }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text }
        }))
      }
    ]}
  />
)

const AgentsPage = () => (
  <Layout>
    <Hero />
    <Clients />
    <Demo />
    <AgentFeatures />
    <Examples />
    <AgentsFaq />
  </Layout>
)

export default AgentsPage
