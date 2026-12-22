import { getSitemapUrls } from '../../../helpers/get-sitemap-urls'

import { ENTRY_FILE, filesFromEntry, toSdkSnippet } from './shared'

export const EXAMPLES = [
  {
    id: 'first-function',
    label: 'Your first function',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://example.com',
        fn: '({ page }) => page.title()',
        log: 'ola'
      })
    )
  },
  {
    id: 'no-browser',
    label: 'Skip the browser',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://example.com',
        fn: '() => 40 + 2'
      })
    )
  },
  {
    id: 'metadata',
    label: 'Read metadata',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://microlink.io',
        fn: '({ page }) => page.metadata()'
      })
    )
  },
  {
    id: 'extract-css',
    label: 'Extract with CSS rules',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://microlink.io',
        fn: `({ page }) => page.extract({
  title: { selector: 'h1', attr: 'text' },
  description: {
    selector: 'meta[name="description"]',
    attr: 'content'
  }
})`
      })
    )
  },
  {
    id: 'extract-list',
    label: 'Extract a collection',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://news.ycombinator.com',
        fn: `({ page }) => page.extract({
  stories: {
    selectorAll: '.athing',
    attr: {
      title: { selector: '.titleline > a', attr: 'text' },
      href: { selector: '.titleline > a', attr: 'href', type: 'url' }
    }
  }
})`
      })
    )
  },
  {
    id: 'extract-evaluate',
    label: 'Extract with evaluate',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://vercel.com',
        fn: `({ page }) => page.extract({
  version: {
    evaluate: 'window.next.version',
    type: 'string'
  }
})`
      })
    )
  },
  {
    id: 'sitemap',
    label: 'List sitemap URLs',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://microlink.io',
        fn: getSitemapUrls
      })
    )
  },
  {
    id: 'throw',
    label: 'Read a thrown error',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://example.com',
        fn: '() => { throw new Error("boom") }'
      })
    )
  },
  {
    id: 'eval',
    label: 'Read an element',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://example.com',
        fn: "({ page }) => page.$eval('title', el => el.textContent)"
      })
    )
  },
  {
    id: 'extract',
    label: 'Read the page',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://microlink.io',
        fn: `({ page }) => page.evaluate(() => ({
  title: document.title,
  links: document.links.length,
  resources: performance.getEntriesByType('resource').length
}))`
      })
    )
  },
  {
    id: 'click-wait',
    label: 'Click, wait, then scrape',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://news.ycombinator.com',
        fn: `async ({ page }) => {
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
    page.click('a.morelink')
  ])
  return page.$$eval('.titleline a', els =>
    els.map(el => el.textContent)
  )
}`
      })
    )
  },
  {
    id: 'cheerio',
    label: 'require() a package',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://microlink.io/blog',
        fn: `async ({ page }) => {
  const cheerio = require('cheerio')
  const $ = cheerio.load(await page.content())
  return $('article').map((i, el) => ({
    title: $(el).find('h2, h3').first().text(),
    href: $(el).find('a').attr('href')
  })).get()
}`
      })
    )
  },
  {
    id: 'inject',
    label: 'Inject a script',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://microlink.io',
        fn: `({ page }) => page.evaluate(() =>
  $('a[href^="/docs"]').map((i, el) => el.href).get()
)`,
        opts: "{ scripts: 'https://code.jquery.com/jquery-3.5.0.min.js' }"
      })
    )
  },
  {
    id: 'proxy',
    label: 'Run through a proxy',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://github.com/microlinkhq/mql',
        fn: `async ({ page }) => {
  await page.waitForSelector('#repo-stars-counter-star')
  return page.$eval('#repo-stars-counter-star', el => el.title)
}`,
        opts: "{ proxy: { location: 'us' } }"
      })
    )
  },
  {
    id: 'page-state',
    label: 'Get agent-ready page state',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://news.ycombinator.com',
        fn: `({ page }) => page.$$eval(
  'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link]',
  elements => {
    const selector = element => {
      const path = []
      for (let node = element; node && node !== document.body; node = node.parentElement) {
        const siblings = [...node.parentElement.children].filter(
          sibling => sibling.tagName === node.tagName
        )
        path.unshift(node.localName + (siblings.length > 1
          ? \`:nth-of-type(\${siblings.indexOf(node) + 1})\`
          : ''))
      }
      return \`body>\${path.join('>')}\`
    }
    const roles = { A: 'link', BUTTON: 'button', SELECT: 'select', TEXTAREA: 'textbox' }
    const inputRoles = {
      checkbox: 'checkbox',
      radio: 'radio',
      button: 'button',
      submit: 'button',
      reset: 'button',
      image: 'button'
    }
    const visible = element => {
      const style = getComputedStyle(element)
      return element.getClientRects().length && style.visibility !== 'hidden'
    }
    const text = element => {
      const clean = value => (value || '').replace(/\\s+/g, ' ').trim()
      const labelText = node => [...node.childNodes]
        .map(child => {
          if (child.nodeType === Node.TEXT_NODE) return child.textContent
          if (child.nodeType !== Node.ELEMENT_NODE) return ''
          return child.matches('input,select,textarea,button') ? '' : labelText(child)
        })
        .join('')
      const labelledBy = clean(
        (element.getAttribute('aria-labelledby') || '')
          .split(/\\s+/)
          .map(id => document.getElementById(id))
          .filter(Boolean)
          .map(labelText)
          .join(' ')
      )
      const label = element.labels
        ? clean([...element.labels].map(labelText).join(' '))
        : ''
      const isField = /^(INPUT|SELECT|TEXTAREA)$/.test(element.tagName)
      const content = isField ? '' : element.innerText
      const value = element.tagName === 'INPUT' &&
        /^(button|submit|reset)$/.test(element.type)
        ? element.value
        : ''
      const alt = element.tagName === 'IMG' ||
        (element.tagName === 'INPUT' && element.type === 'image')
        ? element.getAttribute('alt')
        : element.querySelector('img[alt]')?.getAttribute('alt')
      return labelledBy ||
        clean(element.getAttribute('aria-label')) ||
        label ||
        clean(value) ||
        clean(content) ||
        clean(alt) ||
        clean(element.getAttribute('placeholder')) ||
        clean(element.getAttribute('title'))
    }
    return {
      title: document.title,
      url: location.href,
      elements: elements.filter(visible)
        .map((element, index) => ({
          index,
          role: element.getAttribute('role') ||
            (element.tagName === 'INPUT'
              ? inputRoles[element.type] || 'input'
              : roles[element.tagName]) ||
            element.localName,
          text: text(element),
          selector: selector(element)
        }))
    }
  }
)`
      })
    )
  },
  {
    id: 'structured-data',
    label: 'Extract structured data',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://microlink.io',
        fn: `({ page }) => page.$$eval('script[type="application/ld+json"]', scripts =>
  scripts.flatMap(script => {
    try {
      const value = JSON.parse(script.textContent)
      return Array.isArray(value) ? value : [value]
    } catch (_) {
      return []
    }
  })
)`
      })
    )
  },
  {
    id: 'page-outline',
    label: 'Build a page outline',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://microlink.io',
        fn: `({ page }) => page.$$eval('h1, h2, h3, h4, h5, h6', headings =>
  headings
    .filter(heading => heading.getClientRects().length)
    .map(heading => ({
      level: Number(heading.tagName.slice(1)),
      text: heading.innerText.replace(/\\s+/g, ' ').trim()
    }))
    .filter(heading => heading.text)
)`
      })
    )
  },
  {
    id: 'technology-signals',
    label: 'Inspect technology signals',
    files: filesFromEntry(
      toSdkSnippet({
        url: 'https://microlink.io',
        fn: `({ page }) => page.evaluate(() => ({
  generator: document.querySelector('meta[name="generator"]')?.content || null,
  scripts: [...document.scripts]
    .map(script => script.src)
    .filter(Boolean)
    .map(src => new URL(src).hostname)
    .filter((host, index, hosts) => hosts.indexOf(host) === index),
  stylesheets: [...document.querySelectorAll('link[rel="stylesheet"][href]')]
    .map(link => new URL(link.href).hostname)
    .filter((host, index, hosts) => hosts.indexOf(host) === index),
  globals: Object.entries({
    React: 'React',
    Vue: 'Vue',
    AngularJS: 'angular',
    jQuery: 'jQuery',
    Shopify: 'Shopify',
    WordPress: 'wp'
  })
    .filter(([, global]) => global in window)
    .map(([technology]) => technology)
}))`
      })
    )
  },
  {
    id: 'multiple-files',
    label: 'Multiple files',
    files: {
      [ENTRY_FILE]: `import createClient from 'microlink.io'
import { scrape } from './scrape.mjs'

const microlink = createClient()

export default microlink.function('https://example.com', scrape)
`,
      'scrape.mjs': `export const scrape = ({ page }) => page.title()
`
    }
  },
  {
    id: 'typescript',
    label: 'TypeScript function',
    files: {
      [ENTRY_FILE]: `import createClient from 'microlink.io'
import { scrape } from './scrape.ts'

const microlink = createClient()

export default microlink.function('https://example.com', scrape)
`,
      'scrape.ts': `import type { FunctionArgs } from 'microlink.io'

export const scrape = async ({ page }: FunctionArgs) => {
  const title = await page.title()
  const paragraph = await page.$eval('p', el => el.textContent)
  return { title, paragraph }
}
`
    }
  }
]

export const DEFAULT_EXAMPLE = EXAMPLES[0]
export const DEFAULT_FILES = DEFAULT_EXAMPLE.files

export const exampleIdForFiles = files => {
  const serialized = JSON.stringify(files)
  const match = EXAMPLES.find(
    example => JSON.stringify(example.files) === serialized
  )
  return match ? match.id : 'custom'
}
