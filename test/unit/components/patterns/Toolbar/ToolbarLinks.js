import { describe, expect, test } from 'vitest'

import {
  NAVIGATION_SECTIONS,
  agentsMatcher,
  getToolbarSectionFromPathname,
  withGroupItems
} from '../../../../../src/components/patterns/Toolbar/ToolbarLinks'
import {
  TOOL_VARIANTS,
  variantsOf
} from '../../../../../src/helpers/tool-variants'
import { AGENT_CLIENTS } from '../../../../../src/helpers/agent-clients'
import pageCreationDates from '../../../../../data/git-timestamps-created.json'

const sectionOf = name =>
  NAVIGATION_SECTIONS.find(({ label }) => label === name)
const labelsOf = items => items.map(({ label }) => label)
const groupOf = (section, name) =>
  sectionOf(section).groups.find(({ label }) => label === name)

const OWN_DOMAIN_TOOL_CREATION_DATES = {
  'https://difftool.microlink.io': '2026-11-13T00:00:00.000Z',
  'https://geolocation.microlink.io': '2026-03-06T00:00:00.000Z',
  'https://nodebox.microlink.io': '2026-11-18T00:00:00.000Z'
}

const firstPageDateOf = href =>
  [
    pageCreationDates[`src/pages${href}.js`],
    pageCreationDates[`src/pages${href}/index.js`]
  ].sort()[0]

const creationDateOf = ({ href }) =>
  OWN_DOMAIN_TOOL_CREATION_DATES[href] ?? firstPageDateOf(href)

describe('toolbar grouped sections', () => {
  test('products are grouped into four columns', () => {
    expect(labelsOf(sectionOf('Products').groups)).toEqual([
      'Capture',
      'Extract',
      'Preview',
      'Build'
    ])
  })

  test('Extract opens with web scraping, the way into every field', () => {
    expect(groupOf('Products', 'Extract').items[0]).toMatchObject({
      label: 'Web Scraping',
      href: '/scraping'
    })
  })

  test('Extract lists crawl right after web scraping', () => {
    expect(groupOf('Products', 'Extract').items[1]).toMatchObject({
      label: 'Crawl',
      href: '/crawl'
    })
  })

  test('tools are grouped by what you do with a URL, integrations last', () => {
    const { groups } = sectionOf('Tools')
    expect(labelsOf(groups)).toEqual([
      'Capture',
      'Build',
      'Convert',
      'Inspect',
      'Integrations'
    ])
  })

  test('Build stacks under Capture, every other group starts a column', () => {
    const stacked = sectionOf('Tools').groups.filter(({ stacked }) => stacked)
    expect(labelsOf(stacked)).toEqual(['Build'])
  })

  test.each(TOOL_VARIANTS.map(variants => [variants[0].href, variants]))(
    'the menu lists exactly one version of %s',
    (_, variants) => {
      const hrefs = sectionOf('Tools').items.map(({ href }) => href)
      const listed = variants.filter(({ href }) => hrefs.includes(href))
      expect(listed).toHaveLength(1)
    }
  )

  test('a menu entry stays active on every version of its tool', () => {
    sectionOf('Tools').items.forEach(({ href, actively }) =>
      variantsOf(href).forEach(variant =>
        expect(
          actively({ location: { pathname: variant.href } }),
          variant.href
        ).toBe(true)
      )
    )
  })

  test('Capture and Convert name each tool once', () => {
    expect(labelsOf(groupOf('Tools', 'Capture').items)).toEqual([
      'Website Screenshot',
      'Tweet Screenshot'
    ])
    expect(labelsOf(groupOf('Tools', 'Convert').items)).toEqual([
      'Website to PDF',
      'Website to Markdown',
      'HTML to Image',
      'Image Extractor',
      'Email & Phone Extractor',
      'Embed URL',
      'Video Downloader'
    ])
  })

  test('Inspect holds the tools that look into a URL', () => {
    expect(labelsOf(groupOf('Tools', 'Inspect').items)).toEqual([
      'Sharing Debugger',
      'Difftool',
      'Geolocation',
      'Sitemap Extractor',
      'DESIGN.md Generator'
    ])
    expect(
      groupOf('Tools', 'Inspect').items.find(
        ({ label }) => label === 'Difftool'
      )
    ).toMatchObject({
      href: 'https://difftool.microlink.io',
      externalIcon: false
    })
  })

  test('Build holds the browser tools that write and run code', () => {
    expect(labelsOf(groupOf('Tools', 'Build').items)).toEqual([
      'Editor',
      'Component Builder',
      'Nodebox'
    ])
    expect(
      groupOf('Tools', 'Build').items.find(({ label }) => label === 'Nodebox')
    ).toMatchObject({
      href: 'https://nodebox.microlink.io',
      externalIcon: false
    })
  })

  test('integrations are things you add to your own stack, by audience', () => {
    expect(labelsOf(groupOf('Tools', 'Integrations').items)).toEqual([
      'Agents',
      'SDK',
      'CLI',
      'n8n',
      'Extensions'
    ])
  })

  test('Embed Providers is a reference page under Resources', () => {
    expect(labelsOf(sectionOf('Resources').items)).toContain('Embed Providers')
    expect(labelsOf(sectionOf('Tools').items)).not.toContain('Embed Providers')
  })

  test('tools footer links to the tools index', () => {
    expect(sectionOf('Tools').footer).toMatchObject({
      label: 'See all tools',
      href: '/tools'
    })
  })

  test('tools footer names the tool whose page is the newest in the menu', () => {
    const { footer, items } = sectionOf('Tools')
    const latest = items.find(({ label }) => label === footer.latest)
    const dates = items.map(creationDateOf)

    expect(dates).not.toContain(undefined)
    expect(creationDateOf(latest)).toBe(dates.sort().at(-1))
  })

  test('dates a moved page from its first file, so a move is not a launch', () => {
    expect(firstPageDateOf('/integrations/builder')).toBe(
      '2026-06-09T00:00:00.000Z'
    )
  })

  test.each(['Products', 'Tools', 'Resources'])(
    '%s items are every group item, each listed once',
    name => {
      const section = sectionOf(name)
      expect(section.items).toEqual(
        section.groups.flatMap(({ items }) => items)
      )
      const hrefs = section.items.map(({ href }) => href)
      expect(new Set(hrefs).size).toBe(hrefs.length)
    }
  )

  test.each(['Products', 'Tools', 'Resources'])(
    'every %s item has a description',
    name => {
      sectionOf(name).groups.forEach(({ items }) =>
        items.forEach(item => expect(item.description, item.label).toBeTruthy())
      )
    }
  )

  test('resources are grouped by why you open them', () => {
    expect(labelsOf(sectionOf('Resources').groups)).toEqual([
      'Learn',
      'Reference',
      'Updates',
      'Company'
    ])
    expect(labelsOf(groupOf('Resources', 'Reference').items)).toEqual([
      'Benchmark',
      'Embed Providers',
      'User Agents'
    ])
  })

  test('resources footer links to the blog', () => {
    expect(sectionOf('Resources').footer).toEqual({
      label: 'Blog',
      href: '/blog'
    })
  })

  test('a section without groups keeps the items it already has', () => {
    const section = { label: 'Plain', items: [{ label: 'One', href: '/one' }] }
    expect(withGroupItems(section)).toBe(section)
  })

  test('each internal href maps to the section that lists it', () => {
    for (const section of NAVIGATION_SECTIONS) {
      for (const item of section.items) {
        if (!item.href.startsWith('/')) continue
        expect(getToolbarSectionFromPathname(item.href), item.href).toBe(
          section.label
        )
      }
    }
  })

  test.each([
    ['/tools/website-screenshot/bulk', 'Tools'],
    ['/tools/website-screenshot/mobile', 'Tools'],
    ['/tools/linkedin-post-inspector', 'Tools'],
    ['/tools/phone-number-extractor', 'Tools'],
    ['/editor', 'Tools'],
    ['/integrations', 'Tools'],
    ['/extensions', 'Tools'],
    ['/tools', 'Tools'],
    ['/screenshot', 'Products'],
    ['/file-conversion', 'Products'],
    ['/embed', 'Products'],
    ['/embed/providers', 'Resources'],
    ['/embed/providers/extra', 'Resources'],
    ['/metadata', 'Products'],
    ['/media', 'Products'],
    ['/blog', 'Resources'],
    ['/blog/post', 'Resources'],
    ['/user-agents', 'Resources'],
    ['/changelog', 'Resources'],
    ['/nowhere', ''],
    ['https://difftool.microlink.io', ''],
    ['https://geolocation.microlink.io', ''],
    ['https://unavatar.io', '']
  ])('maps %s to the %s section', (pathname, section) => {
    expect(getToolbarSectionFromPathname(pathname)).toBe(section)
  })
})

const agentsItem = () =>
  groupOf('Tools', 'Integrations').items.find(({ label }) => label === 'Agents')

describe('agents nav item', () => {
  test('uses the agents matcher', () => {
    expect(agentsItem().actively).toBe(agentsMatcher)
  })

  test('names only clients the hub lists', () => {
    const named = agentsItem()
      .description.replace(/^Connect /, '')
      .split(', ')
    const listed = AGENT_CLIENTS.map(({ label }) => label)
    named.forEach(name => expect(listed, name).toContain(name))
  })

  test.each([
    ['/integrations', true],
    ['/integrations/', true],
    ['/integrations/claude', true],
    ['/integrations/grok/', true],
    ['/integrations/gemini-cli', false],
    ['/integrations/sdk', false],
    ['/integrations/cli', false],
    ['/integrations/n8n', false],
    ['/integrations/builder', false],
    ['/integrations-x', false],
    ['/', false]
  ])('%s is active: %s', (pathname, active) => {
    expect(agentsMatcher({ location: { pathname } })).toBe(active)
  })
})
