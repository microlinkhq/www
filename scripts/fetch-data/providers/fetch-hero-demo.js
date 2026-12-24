'use strict'

const {
  access,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile
} = require('fs/promises')
const createClient = require('microlink.io')
const { default: pMap } = require('p-map')
const path = require('path')

const {
  SNAPSHOT_DEMOS,
  REQUEST_OPTS,
  runsFunction
} = require('../../../src/components/pages/home/hero-demo-requests')
const { MIN_PAID_CONCURRENCY, retryRateLimited } = require('../api-limits')

const DIST = path.resolve(__dirname, '../../../static/data/hero-demo')
const KEYLESS_CONCURRENCY = 2

const API_HEADERS = [
  'cache-control',
  'content-type',
  'etag',
  'server-timing',
  'x-cache-status',
  'x-cache-ttl',
  'x-fetch-mode',
  'x-fetch-time',
  'x-request-id',
  'x-response-time'
]
const PAGE_HEADERS = ['cache-control', 'content-type', 'etag']

const keyless = createClient()

const createFetchClient = (apiKey = process.env.MICROLINK_API_KEY) =>
  createClient({ apiKey })

const concurrencyFor = apiKey =>
  apiKey ? MIN_PAID_CONCURRENCY : KEYLESS_CONCURRENCY

const needsKey = ({ search, vertical }) =>
  Boolean(search) || runsFunction(vertical)

const snapshotKeys = apiKey =>
  Object.keys(SNAPSHOT_DEMOS).filter(
    key => apiKey || !needsKey(SNAPSHOT_DEMOS[key])
  )

const apiUrlFor = ({ url, search, vertical }) =>
  search
    ? `https://pro.microlink.io/?url=${encodeURIComponent(url)}`
    : keyless.apiUrl(url, REQUEST_OPTS[vertical])

const pickHeaders = (headers, names) =>
  Object.fromEntries(
    Object.entries(headers).filter(([name]) => names.includes(name))
  )

const publishable = ({ apiUrl, body, headers }) => ({
  apiUrl,
  body: body.headers
    ? { ...body, headers: pickHeaders(body.headers, PAGE_HEADERS) }
    : body,
  headers: pickHeaders(headers, API_HEADERS)
})

const snapshotFiles = async dist =>
  (await readdir(dist)).filter(
    file => file.endsWith('.json') && file !== 'index.json'
  )

const republishSaved = async dist =>
  Promise.all(
    (await snapshotFiles(dist)).map(async file => {
      const filepath = path.join(dist, file)
      try {
        const saved = JSON.parse(await readFile(filepath, 'utf8'))
        await writeFile(filepath, JSON.stringify(publishable(saved)))
      } catch {
        await rm(filepath)
      }
    })
  )

const toSearchEntry = async (demo, client) => {
  const { query, type, limit } = demo.search
  const { results } = await client.search(query, type ? { type } : {})
  return {
    apiUrl: apiUrlFor(demo),
    body: {
      status: 'success',
      data: { query, ...(type && { type }), results: results.slice(0, limit) },
      statusCode: 200
    },
    headers: {}
  }
}

const toEntry = async (key, client = createFetchClient()) => {
  const demo = SNAPSHOT_DEMOS[key]
  if (demo.search) return toSearchEntry(demo, client)
  const { url, vertical } = demo
  const { response, ...body } = await client.request(
    url,
    REQUEST_OPTS[vertical]
  )
  return publishable({
    apiUrl: apiUrlFor(demo),
    body,
    headers: Object.fromEntries(response.headers.entries())
  })
}

const manifestCovers = async (dist, keys) => {
  try {
    const manifest = JSON.parse(
      await readFile(path.join(dist, 'index.json'), 'utf8')
    )
    const isCurrent = key => manifest[key] === apiUrlFor(SNAPSHOT_DEMOS[key])
    if (!keys.every(isCurrent)) return false
    const present = await Promise.all(
      keys.map(key =>
        access(path.join(dist, `${key}.json`)).then(
          () => true,
          () => false
        )
      )
    )
    return present.every(Boolean)
  } catch {
    return false
  }
}

const fetchHeroDemo = async ({
  apiKey = process.env.MICROLINK_API_KEY,
  client = createFetchClient(apiKey),
  dist = DIST
} = {}) => {
  const keys = snapshotKeys(apiKey)
  await mkdir(dist, { recursive: true })
  await republishSaved(dist)
  if (!(await manifestCovers(dist, keys))) {
    await rm(path.join(dist, 'index.json'), { force: true })
  }
  return require('../create-provider').fromCode(
    async () => {
      const entries = await pMap(
        snapshotKeys(apiKey),
        async key => {
          const entry = await retryRateLimited(() => toEntry(key, client))
          await writeFile(path.join(dist, `${key}.json`), JSON.stringify(entry))
          return [key, entry.apiUrl]
        },
        { concurrency: concurrencyFor(apiKey) }
      )
      const snapshots = Object.fromEntries(entries)
      const stale = (await snapshotFiles(dist)).filter(
        file => snapshots[file.replace('.json', '')] === undefined
      )
      await Promise.all(stale.map(file => rm(path.join(dist, file))))
      return snapshots
    },
    { dist: path.join(dist, 'index.json') }
  )
}

module.exports = fetchHeroDemo
module.exports.dist = DIST
module.exports.toEntry = toEntry
module.exports.concurrencyFor = concurrencyFor
module.exports.snapshotKeys = snapshotKeys
module.exports.createFetchClient = createFetchClient
