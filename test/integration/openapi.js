import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import {
  OPENAPI_PATH,
  buildOpenApi,
  errorCodesFrom,
  parameterNameFrom,
  parametersFromDoc,
  schemaFromTypes,
  typesFromParameterDoc
} from '../../src/helpers/openapi.js'
import { crawlAnswer } from '../utils/crawl-docs'

const ROOT = process.cwd()
const PARAMETERS_DIR = path.join(ROOT, 'src/content/docs/api/parameters')
const ERROR_CODES_PATH = path.join(
  ROOT,
  'src/content/docs/api/basics/error-codes.md'
)
const OPENAPI_FILE = path.join(ROOT, 'static/openapi.json')
const VERCEL_CONFIG = path.join(ROOT, 'vercel.json')
const PAGE_404 = path.join(ROOT, 'src/pages/404.js')

const parameterFiles = fs
  .readdirSync(PARAMETERS_DIR, { recursive: true })
  .filter(entry => entry.endsWith('.md'))
  .map(entry => entry.split(path.sep).join('/'))
  .sort()

const parameters = parameterFiles.flatMap(file =>
  parametersFromDoc(
    file,
    fs.readFileSync(path.join(PARAMETERS_DIR, file), 'utf8')
  )
)

const errorCodes = errorCodesFrom(fs.readFileSync(ERROR_CODES_PATH, 'utf8'))
const spec = buildOpenApi({ parameters, errorCodes })
const published = JSON.parse(fs.readFileSync(OPENAPI_FILE, 'utf8'))
const { headers } = JSON.parse(fs.readFileSync(VERCEL_CONFIG, 'utf8'))

describe('parameter parsing', () => {
  test('names a nested file as a dotted query parameter', () => {
    expect(parameterNameFrom('screenshot/type.md')).toBe('screenshot.type')
    expect(parameterNameFrom('screenshot/index.md')).toBe('screenshot')
  })

  test('reads the Type line, not later examples', () => {
    expect(
      typesFromParameterDoc(`---
title: timeout
---

Type: <TypeContainer><Type children='<string>'/> | <Type children='<number>'/></TypeContainer>

Later <Type children="'10s'"/>
`)
    ).toEqual(['<string>', '<number>'])
  })

  test('maps union types to oneOf', () => {
    expect(schemaFromTypes(['<boolean>', '<object>'])).toEqual({
      oneOf: [
        { type: 'boolean' },
        { type: 'object', additionalProperties: true }
      ]
    })
  })

  test('keeps string-or-array parameter types', () => {
    expect(schemaFromTypes(['<string>', '<string[]>'])).toEqual({
      oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }]
    })
  })
})

describe('OpenAPI document', () => {
  test('is OpenAPI 3.1 at the published path', () => {
    expect(spec.openapi).toBe('3.1.0')
    expect(OPENAPI_PATH).toBe('/openapi.json')
    expect(spec.paths['/'].get.operationId).toBe('retrieveUrl')
  })

  test('documents every API parameter page', () => {
    const names = spec.paths['/'].get.parameters.map(({ name }) => name)
    expect(parameterFiles.length).toBeGreaterThan(0)
    for (const file of parameterFiles) {
      expect(names).toContain(parameterNameFrom(file))
    }
    expect(names).toContain('url')
    expect(
      spec.paths['/'].get.parameters.find(({ name }) => name === 'url').required
    ).toBe(true)
    expect(
      spec.paths['/'].get.parameters.find(({ name }) => name === 'click').schema
    ).toEqual({
      oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }]
    })
  })

  test('answers a pending detach request with 202 and Retry-After', () => {
    const pending = spec.paths['/'].get.responses['202']
    expect(pending.content['application/json'].schema.$ref).toBe(
      '#/components/schemas/Pending'
    )
    expect(pending.headers['Retry-After'].schema).toEqual({
      type: 'integer',
      minimum: 0
    })
    expect(spec.components.schemas.Pending.properties.status.const).toBe(
      'pending'
    )
  })

  test.each([
    [
      'crawl',
      ['limit', 'depth', 'include', 'exclude', 'pageSize', 'cursor', 'start']
    ],
    ['sitemap', ['include', 'exclude', 'subdomains', 'limit', 'cursor']]
  ])('names each option of %s with a dot', (parent, options) => {
    const names = spec.paths['/'].get.parameters.map(({ name }) => name)
    expect(names.filter(name => name.startsWith(`${parent}.`))).toEqual(
      options.map(option => `${parent}.${option}`)
    )
  })

  test('describes an option from its section, in plain text', () => {
    const named = wanted =>
      spec.paths['/'].get.parameters.find(({ name }) => name === wanted)
    expect(named('crawl.limit').schema).toEqual({ type: 'number' })
    expect(named('crawl.depth').schema).toEqual({ type: 'number' })
    expect(named('crawl.depth').description).toContain('from 1 to 5')
    expect(named('crawl.start').description).toMatch(/^Set it to false to/)
    expect(named('crawl.pageSize').externalDocs.url).toBe(
      'https://microlink.io/docs/api/parameters/crawl#pagesize'
    )
    for (const { name, description } of spec.paths['/'].get.parameters) {
      if (!/^(crawl|sitemap)\./.test(name)) continue
      expect(description, name).not.toMatch(/<Type|\]\(|:$/)
    }
  })

  test('reads the options of the Options section only', () => {
    const namesOf = body =>
      parametersFromDoc('x.md', `---\ntitle: x\n---\n${body}`).map(
        ({ name }) => name
      )
    expect(namesOf('\n### nope\n\nA code.\n')).toEqual(['x'])
  })

  test('takes the first prose of a section as its description', () => {
    const [, option] = parametersFromDoc(
      'x.md',
      `---
title: x
---

## Options

### depth

Type: <Type children='<number>'/>


Default: <Type children='1'/>


How deep it goes.
`
    )
    expect(option.description).toBe('How deep it goes.')
  })

  test('describes a running crawl in the 202 answer', () => {
    expect(spec.paths['/'].get.responses['202'].description).toContain('crawl')
    const { crawl } = spec.components.schemas.Pending.properties.data.properties
    expect(Object.keys(crawl.properties).toSorted()).toEqual(
      Object.keys(crawlAnswer('pending')).toSorted()
    )
  })

  test('gives 4xx and 5xx a typed error schema', () => {
    const responses = spec.paths['/'].get.responses
    for (const status of [
      '400',
      '401',
      '403',
      '408',
      '422',
      '424',
      '429',
      '500',
      '503'
    ]) {
      expect(responses[status].content['application/json'].schema.$ref).toBe(
        '#/components/schemas/Error'
      )
    }

    const error = spec.components.schemas.Error
    expect(error.required).toEqual(['status', 'code', 'message'])
    expect(error.properties.code.enum).toEqual(errorCodes)
    expect(error.properties.message.type).toBe('string')
    expect(errorCodes).toContain('EAUTH')
    expect(errorCodes).toContain('ERATE')
  })

  test('explains both EUNREACHABLE causes on the 424 response', () => {
    const unreachable = spec.paths['/'].get.responses['424']
    expect(unreachable.description).toContain('EUNREACHABLE')
    expect(unreachable.description).toContain(
      'sent no response in the time Microlink waited for it'
    )
    expect(unreachable.description).toContain(
      'answered an error status with a response the browser cannot show'
    )
    expect(unreachable.headers['Retry-After'].schema).toEqual({
      type: 'integer',
      minimum: 0
    })
  })

  test('names a lost browser on the 500 response', () => {
    expect(spec.paths['/'].get.responses['500'].description).toContain(
      'EBRWSRFAILED'
    )
  })

  test('matches the committed file so deploys stay in sync', () => {
    expect(published).toEqual(spec)
  })
})

describe('published files', () => {
  test('serves openapi.json with CORS so agents can fetch it', () => {
    const rule = headers.find(({ source }) => source === '/openapi.json')
    expect(rule).toBeDefined()
    expect(rule.headers.find(({ key }) => key === 'content-type').value).toBe(
      'application/json; charset=utf-8'
    )
    expect(
      rule.headers.find(({ key }) => key === 'access-control-allow-origin')
        .value
    ).toBe('*')
  })

  test('the HTML 404 page renders the same recovery links', () => {
    const page = fs.readFileSync(PAGE_404, 'utf8')
    expect(page).toContain('notFoundLinks')
    expect(page).toContain("from 'helpers/page-markdown'")
    expect(page).toContain('prefetch={false}')
  })
})
