/* global fetch */

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import cloudflareBotsDirectory from 'cloudflare-bot-directory'
import topUserAgents from 'top-user-agents'
import { once } from '../../src/helpers/once.js'

import { extractBotName } from './extract-bot.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')

const installedVersion = name =>
  JSON.parse(readFileSync(join(ROOT, 'node_modules', name, 'package.json')))
    .version

const publishedAt = async name => {
  const res = await fetch(`https://registry.npmjs.org/${name}`)
  if (!res.ok) return 0
  const { time } = await res.json()
  return Date.parse(time?.[installedVersion(name)]) || 0
}

const sortAlphabetically = (a, b) =>
  a.toLowerCase().localeCompare(b.toLowerCase())

const REGEX_SYNTAX_OR_WHITESPACE = /[\\^$*+?()[\]{}|\s]/
const ESCAPED_LITERAL = /\\([./-])/g

const toLiteralUserAgent = pattern => {
  const literal = pattern.replace(ESCAPED_LITERAL, '$1').replace(/\/$/, '')
  return REGEX_SYNTAX_OR_WHITESPACE.test(literal) ? null : literal
}

const userAgentsOf = item => {
  const samples = item.instances?.accepted ?? []
  if (samples.length > 0) return samples
  return (item.pattern?.accepted ?? []).map(toLiteralUserAgent).filter(Boolean)
}

export const parseWellKnownBots = text => {
  const items = JSON.parse(text)

  const toUserAgent = items => {
    const agents = items.map(userAgentsOf).flat()
    const uniqueAgents = new Map()

    for (const agent of agents) {
      const normalizedAgent = agent.trim()
      const lowercasedAgent = normalizedAgent.toLowerCase()
      if (!uniqueAgents.has(lowercasedAgent)) {
        uniqueAgents.set(lowercasedAgent, normalizedAgent)
      }
    }

    return Array.from(uniqueAgents.values()).sort(sortAlphabetically)
  }

  const ai = items.filter(item => item.categories.includes('ai'))
  const rest = items.filter(item => !item.categories.includes('ai'))

  return {
    crawler: toUserAgent(rest),
    ai: toUserAgent(ai)
  }
}

const SOURCES = [
  [
    'wellKnownBots',
    'https://raw.githubusercontent.com/arcjet/well-known-bots/main/well-known-bots.json',
    parseWellKnownBots
  ],
  [
    'crawlerAgents',
    'https://raw.githubusercontent.com/monperrus/crawler-user-agents/refs/heads/master/crawler-user-agents.json',
    text => {
      const items = JSON.parse(text)
      const isTaggedAI = item => item.tags?.includes('ai-crawler')
      const instancesOf = items => items.flatMap(item => item.instances)

      return {
        ai: instancesOf(items.filter(isTaggedAI)),
        crawler: instancesOf(items.filter(item => !isTaggedAI(item)))
      }
    }
  ]
].reduce((acc, [key, url, mapper = value => value]) => {
  acc[key] = once(() =>
    fetch(url)
      .then(res => res.text())
      .then(mapper)
  )
  return acc
}, {})

const isValidCrawler = crawler => {
  if (!crawler) return false
  if (/^[0-9]/.test(crawler)) return false
  if (crawler.includes('(') || crawler.includes(')')) return false
  return true
}

const buildAI = async () => {
  const result = (await SOURCES.wellKnownBots().then(({ ai }) => ai)).reduce(
    (acc, userAgent) => {
      const output = extractBotName(userAgent)
      if (output) {
        if (!acc.includes(output)) {
          acc.push(output)
        }
      }
      return acc
    },
    []
  )

  cloudflareBotsDirectory
    .filter(bot => bot.category.startsWith('AI'))
    .map(bot => bot.userAgentPatterns)
    .flat()
    .map(bot => extractBotName(bot.toLowerCase().replace(/\/$/, '')))
    .filter(Boolean)
    .forEach(ai => {
      if (!result.includes(ai)) {
        result.push(ai)
      }
    })

  ;(await SOURCES.crawlerAgents().then(({ ai }) => ai))
    .map(extractBotName)
    .filter(isValidCrawler)
    .forEach(ai => {
      if (!result.includes(ai)) {
        result.push(ai)
      }
    })

  return result.sort(sortAlphabetically)
}

const AI_AGENT_MARKERS = [
  'anthropic',
  'bard',
  'chatgpt',
  'claude',
  'cohere',
  'gemini',
  'llama',
  'meta-llm',
  'mistralai',
  'mixtral',
  'openai',
  'perplexity'
]

const isAIAgent = name => {
  const lowercased = name.toLowerCase()
  return AI_AGENT_MARKERS.some(marker => lowercased.includes(marker))
}

const separateAIAgents = ({ ai, crawler }) => ({
  ai: [...new Set([...ai, ...crawler.filter(isAIAgent)])].sort(
    sortAlphabetically
  ),
  crawler: crawler.filter(name => !isAIAgent(name))
})

const buildCrawler = async ai => {
  const result = (
    await SOURCES.wellKnownBots().then(({ crawler }) => crawler)
  ).reduce((acc, crawlerAgent) => {
    const crawler = extractBotName(crawlerAgent)
    if (
      isValidCrawler(crawler) &&
      !ai.includes(crawler) &&
      !acc.includes(crawler)
    ) {
      acc.push(crawler)
    }
    return acc
  }, [])

  ;(await SOURCES.crawlerAgents().then(({ crawler }) => crawler)).forEach(
    crawlerAgent => {
      const crawler = extractBotName(crawlerAgent)
      if (
        isValidCrawler(crawler) &&
        !ai.includes(crawler) &&
        !result.includes(crawler)
      ) {
        result.push(crawler)
      }
    }
  )

  cloudflareBotsDirectory
    .filter(bot => !bot.category.startsWith('AI'))
    .map(bot => bot.userAgentPatterns)
    .flat()
    .map(bot => extractBotName(bot.toLowerCase().replace(/\/$/, '')))
    .filter(crawler => isValidCrawler(crawler))
    .forEach(crawler => {
      if (!ai.includes(crawler) && !result.includes(crawler)) {
        result.push(crawler)
      }
    })

  return result.sort(sortAlphabetically)
}

export const buildUserAgents = async () => {
  const knownAI = await buildAI()
  const { ai, crawler } = separateAIAgents({
    ai: knownAI,
    crawler: await buildCrawler(knownAI)
  })
  const updatedAt =
    Math.max(
      await publishedAt('top-user-agents'),
      await publishedAt('cloudflare-bot-directory')
    ) || Date.now()
  return {
    ai,
    crawler,
    updatedAt,
    user: topUserAgents
  }
}
