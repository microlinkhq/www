import fs from 'node:fs'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import {
  SKILLS_CONTENT_DIR,
  pageExists
} from '../../../scripts/fetch-data/page-exists'

const SKILL_NAME = `page-exists-test-${process.pid}`
const SKILL_FILE = path.resolve(SKILLS_CONTENT_DIR, `${SKILL_NAME}.md`)

beforeAll(() => {
  fs.mkdirSync(path.dirname(SKILL_FILE), { recursive: true })
  fs.writeFileSync(SKILL_FILE, '# skill\n')
})

afterAll(() => fs.rmSync(SKILL_FILE, { force: true }))

describe('page exists', () => {
  test.each([
    '/',
    '/metadata',
    '/metadata/',
    '/metadata?source=integrations#top',
    '/%6Detadata',
    '/docs%2Fguides',
    '/docs/guides',
    '/docs/api/getting-started/mcp',
    '/blog/automate-open-graph-audit',
    '/about',
    `/skills/${SKILL_NAME}`,
    `/skills/${SKILL_NAME}/`
  ])('finds the page %j is served from', href => {
    expect(pageExists(href)).toBe(true)
  })

  test.each([
    '/no-such-use-case-page',
    '/docs/api/getting-started/no-such-doc',
    '/fragments/changelog',
    '/skills/no-such-skill',
    `/${SKILL_NAME}`,
    '/../../gatsby-node',
    '/%2E%2E%2F%2E%2E%2Fgatsby-node',
    '/integrations/%2E%2E%2Fmetadata',
    '/%2E%2Fmetadata',
    '/docs/%2E%2Fguides',
    '/%zz'
  ])('reports %j as missing', href => {
    expect(pageExists(href)).toBe(false)
  })
})
