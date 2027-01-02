import React from 'react'

import { Table, Tbody, Td, Th, Thead, Tr } from 'components/markdown/Table'

export const DATASET_URL =
  'https://microlink.io/datasets/websites-blocking-ai-agents-2027-01.csv'

export const BLOCKERS = [
  { name: 'Cloudflare', keys: ['cloudflare'], refused: 104, opened: 98 },
  { name: 'Akamai', keys: ['akamai'], refused: 22, opened: 20 },
  { name: 'AWS WAF', keys: ['aws-waf'], refused: 18, opened: 17 },
  { name: 'DataDome', keys: ['datadome'], refused: 13, opened: 12 },
  { name: 'Amazon CloudFront', keys: ['cloudfront'], refused: 8, opened: 4 },
  { name: 'Fastly', keys: ['fastly'], refused: 4, opened: 4 },
  { name: 'PerimeterX (HUMAN)', keys: ['perimeterx'], refused: 3, opened: 3 },
  {
    name: '11 others',
    keys: [
      'kinsta',
      'automattic',
      'recaptcha',
      'weibo',
      'anubis',
      'siteground',
      'hcaptcha',
      'vercel',
      'imperva',
      'f5',
      'ddos-guard'
    ],
    refused: 12,
    opened: 10
  },
  { name: 'Not identified', keys: ['not named'], refused: 9, opened: 8 }
]

export const ROBOTS_BANS = [
  { bot: 'Bytespider', owner: 'ByteDance', sites: 183 },
  { bot: 'CCBot', owner: 'Common Crawl', sites: 177 },
  { bot: 'GPTBot', owner: 'OpenAI, training', sites: 167 },
  { bot: 'ClaudeBot', owner: 'Anthropic, training', sites: 160 },
  { bot: 'Meta-ExternalAgent', owner: 'Meta', sites: 145 },
  { bot: 'Google-Extended', owner: 'Google, Gemini', sites: 131 },
  { bot: 'PerplexityBot', owner: 'Perplexity, search', sites: 118 },
  { bot: 'ChatGPT-User', owner: 'OpenAI, on request', sites: 92 },
  { bot: 'Claude-User', owner: 'Anthropic, on request', sites: 89 },
  { bot: 'OAI-SearchBot', owner: 'OpenAI, search', sites: 76 }
]

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0)

const percentOf = (part, whole) => `${Math.round((part / whole) * 100)}%`

const SITES = 1000
const REFUSED = sum(BLOCKERS, 'refused')
const OPENED = sum(BLOCKERS, 'opened')

export const ROBOTS = {
  readable: 847,
  banAI: 228,
  banAIButServed: 172,
  refusedReadable: 114,
  refusedWithoutBan: 58
}

export const STUDY = {
  refused: REFUSED,
  refusedShare: percentOf(REFUSED, SITES),
  refusedAsAgent: 190,
  refusedOnRepeat: 197,
  opened: OPENED,
  openedShare: percentOf(OPENED, REFUSED),
  notOpened: REFUSED - OPENED,
  cloudflareShare: percentOf(BLOCKERS[0].refused, REFUSED),
  banAIShare: percentOf(ROBOTS.banAI, ROBOTS.readable),
  banAIButServedShare: percentOf(ROBOTS.banAIButServed, ROBOTS.banAI),
  refusedWithoutBanShare: percentOf(
    ROBOTS.refusedWithoutBan,
    ROBOTS.refusedReadable
  )
}

export const BlockersTable = () => (
  <Table>
    <Thead>
      <Tr>
        <Th>Who refused the visit</Th>
        <Th>Sites</Th>
        <Th>Opened through Microlink</Th>
      </Tr>
    </Thead>
    <Tbody>
      {BLOCKERS.map(({ name, refused, opened }) => (
        <Tr key={name}>
          <Td>{name}</Td>
          <Td>{refused}</Td>
          <Td>{opened}</Td>
        </Tr>
      ))}
      <Tr>
        <Td>
          <b>Total</b>
        </Td>
        <Td>
          <b>{REFUSED}</b>
        </Td>
        <Td>
          <b>{OPENED}</b>
        </Td>
      </Tr>
    </Tbody>
  </Table>
)

export const RobotsTable = () => (
  <Table>
    <Thead>
      <Tr>
        <Th>Bot</Th>
        <Th>Whose it is</Th>
        <Th>Sites that ban it</Th>
      </Tr>
    </Thead>
    <Tbody>
      {ROBOTS_BANS.map(({ bot, owner, sites }) => (
        <Tr key={bot}>
          <Td>{bot}</Td>
          <Td>{owner}</Td>
          <Td>
            {sites} ({percentOf(sites, ROBOTS.readable)})
          </Td>
        </Tr>
      ))}
    </Tbody>
  </Table>
)
