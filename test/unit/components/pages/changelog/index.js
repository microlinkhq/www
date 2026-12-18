import fs from 'fs'
import path from 'path'
import React from 'react'
import { describe, expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import { CHANGELOG_COMPONENTS } from '../../../../../src/components/pages/changelog'
import { CHANGELOG_TAGS } from '../../../../../src/components/patterns/ChangelogTag'
import { groupByTag } from '../../../../../src/components/pages/changelog/group-by-tag'
import { withBrandLogos } from '../../../../../src/components/patterns/BrandName'
import { CHANGELOG_BRANDS } from '../../../../../src/components/patterns/BrandName/changelog-brands'

const WITHOUT_LOGO = new Set([
  'kaggle',
  'minecraft',
  'mixcloud',
  'venmo',
  'bimi',
  'clearbit',
  'cults3d',
  'ens',
  'libravatar',
  'note',
  'primal',
  'speedrun',
  'tieba'
])

const changelog = fs.readFileSync(
  path.join(process.cwd(), 'src/content/fragments/changelog.md'),
  'utf8'
)

const brandsIn = text => {
  const result = withBrandLogos(text, CHANGELOG_BRANDS)
  if (typeof result === 'string') return []
  return result.props.children
    .filter(node => typeof node !== 'string')
    .map(node => node.props.brand)
}

const logosIn = element => (renderMarkup(element).match(/<svg/g) || []).length

describe('changelog brand logos', () => {
  test('marks every brand in the registry, whole names first', () => {
    for (const brand of Object.keys(CHANGELOG_BRANDS)) {
      expect(brandsIn(`Read it on ${brand} today`), brand).toEqual([brand])
    }
  })

  test('every brand has a drawable logo', () => {
    for (const [brand, icon] of Object.entries(CHANGELOG_BRANDS)) {
      expect(icon.hex, brand).toMatch(/^[0-9A-F]{6}$/i)
      expect(icon.path || icon.paths.join(''), brand).toMatch(/^[Mm]/)
    }
  })

  test('every unavatar provider in the changelog has a logo or is listed', () => {
    const providers = [
      ...changelog.matchAll(/\[([^\]]+)\]\(https:\/\/unavatar\.io\/[\w-]+\)/g)
    ].map(match => match[1])
    expect(providers.length).toBeGreaterThan(50)
    const unmarked = providers.filter(
      name => !WITHOUT_LOGO.has(name.toLowerCase()) && !brandsIn(name).length
    )
    expect(unmarked).toEqual([])
  })

  test('draws the logo inside list text and link labels', () => {
    const { a: A, li: Item } = CHANGELOG_COMPONENTS
    expect(logosIn(<Item>Reads Reddit and IMDb pages.</Item>)).toBe(2)
    expect(logosIn(<A href='/oss'>X/Twitter</A>)).toBe(1)
  })

  test('leaves code and hostnames alone', () => {
    const { li: Item } = CHANGELOG_COMPONENTS
    expect(
      logosIn(
        <Item>
          <code>Reddit</code> on markdown.google.com
        </Item>
      )
    ).toBe(0)
  })
})

const MILESTONE_RE =
  /^- \[[^\]]+\]\([^)]*\):? (crossed [\d,]+|special thanks|sponsored \[unavatar)/i

describe('changelog tags', () => {
  const entries = changelog.split('\n').filter(line => line.startsWith('- '))

  test('tags every entry that is not a milestone', () => {
    const tags = Object.keys(CHANGELOG_TAGS).join('|')
    const tagged = new RegExp(`^- \\*\\*(${tags})\\*\\* \\[`)
    const untagged = entries.filter(
      line => !tagged.test(line) && !MILESTONE_RE.test(line)
    )
    expect(untagged).toEqual([])
  })

  test('draws the tag as text, so color is not the only cue', () => {
    const { strong: Tag } = CHANGELOG_COMPONENTS
    for (const tag of Object.keys(CHANGELOG_TAGS)) {
      expect(renderMarkup(<Tag>{tag}</Tag>)).toContain(tag)
    }
  })
})

describe('changelog timeline', () => {
  const { li: Item, strong: Tag, ul: List } = CHANGELOG_COMPONENTS
  const entry = (tag, text) => (
    <Item key={text}>
      <Tag>{tag}</Tag> {text}
    </Item>
  )
  const entries = [
    entry('Fixed', 'one'),
    '\n',
    entry('Fixed', 'two'),
    entry('New', 'three'),
    <Item key='milestone'>four</Item>,
    entry('Fixed', 'five')
  ]

  test('groups back-to-back entries of one tag without reordering', () => {
    expect(
      groupByTag(entries).map(run => [run.tag, run.entries.length])
    ).toEqual([
      ['Fixed', 2],
      ['New', 1],
      [null, 1],
      ['Fixed', 1]
    ])
  })

  test('takes the tag out of the entry text', () => {
    const [{ entries: fixed }] = groupByTag(entries)
    expect(fixed[0].props.children).toEqual(['', 'one'])
  })

  test('draws one tag per run', () => {
    const markup = renderMarkup(<List>{entries}</List>)
    expect(markup.match(/<strong/g)).toHaveLength(3)
  })
})

describe('changelog bold text', () => {
  const { li: Item, strong: Tag } = CHANGELOG_COMPONENTS

  test('leaves bold words that are not tags as plain bold', () => {
    expect(renderMarkup(<Tag>this</Tag>)).toBe('<strong>this</strong>')
    const [run] = groupByTag([
      <Item key='a'>
        <Tag>this</Tag> option
      </Item>
    ])
    expect(run.tag).toBeNull()
  })

  test('exempts only entries that open as a milestone', () => {
    expect(MILESTONE_RE.test('- [unavatar.io](/a) Crossed 1,000 stars.')).toBe(
      true
    )
    expect(
      MILESTONE_RE.test('- [Microlink](/a): Added a page, special thanks.')
    ).toBe(false)
  })
})
