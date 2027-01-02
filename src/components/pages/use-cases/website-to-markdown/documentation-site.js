import {
  ENTRY_CONCURRENCY,
  PAID_CONCURRENCY
} from '../../../../helpers/pro-plans'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from '../../../../helpers/free-tier'
import { DEFAULT_TTL_HOURS } from '../../../../helpers/plan-timeouts'

const DOCS_URL = 'https://jestjs.io/docs'
const OLD_VERSIONS = '/docs/*/*'
const CONTENT_SELECTOR = '.theme-doc-markdown'

const CURRENT_PAGES = 37
const ALL_PAGES = 187

const SAVE_SCRIPT = `import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import createClient from 'microlink.io'

const microlink = createClient({
  apiKey: process.env.MICROLINK_API_KEY
})

const { pages, errors } = await microlink.sitemap('${DOCS_URL}', {
  exclude: '${OLD_VERSIONS}'
})

const save = async ({ url }) => {
  const markdown = await microlink.markdown(url, {
    selector: '${CONTENT_SELECTOR}',
    toc: false,
    meta: false
  })
  if (!markdown) throw new Error('nothing matches the selector')
  const { pathname } = new URL(url)
  const file = \`markdown\${pathname.replace(/\\/$/, '/index')}.md\`
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, \`Source: \${url}\\n\\n\${markdown}\`)
}

const failed = []
const queue = pages.slice()
const worker = async () => {
  for (let page = queue.shift(); page; page = queue.shift()) {
    await save(page).catch(error => failed.push([page.url, error.message]))
  }
}
await Promise.all(Array.from({ length: ${ENTRY_CONCURRENCY} }, worker))

console.log(\`\${pages.length - failed.length} of \${pages.length} pages saved\`)
if (failed.length > 0) console.log('Failed', failed)
if (errors.length > 0) console.log('Not listed', errors)`

export const CONTENT = {
  slug: 'website-to-markdown/documentation-site',
  head: {
    title: 'Convert a documentation site to Markdown files',
    description:
      'Turn a whole documentation site into Markdown: list its pages, leave out old versions, and save one file per page for search, RAG or an agent.'
  },
  hero: {
    title: 'Convert a documentation site to Markdown, one file per page',
    intro:
      'Convert a documentation site to Markdown and you can search it offline, index it for retrieval or hand it to a coding agent. You need three things: the list of pages, a way to leave out the ones you don’t want, and the content of each page without its menus. The [sitemap](/docs/api/parameters/sitemap) parameter gives you the first two and [markdown](/docs/api/parameters/markdown) the third. Run the loop yourself, or send one [crawl](/crawl) that does it in the background.',
    cta: { label: 'See how crawl works', href: '/crawl' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'A documentation site has more pages than you want',
    paragraphs: [
      `Docs keep their old versions online. On December 30, 2026, the sitemap of the Jest docs listed ${ALL_PAGES} pages, and only ${CURRENT_PAGES} were of the current version. Convert them all and you pay for five copies of each guide. Then your search returns the answer for a version you don’t use.`,
      'Following the links of the menu doesn’t solve it. A script has to open every collapsed section, skip the version switcher, and remember where it has been. Copying the repository doesn’t either: the source files have components, imports and includes that only turn into text when the site is built.',
      `A sitemap already has the whole list, and a path pattern cuts it to the version you need. Each page is then one request that returns [only the element you name](/use-cases/website-to-markdown/clean-content), without the sidebar and the footer. With ${ENTRY_CONCURRENCY} requests at a time, those ${CURRENT_PAGES} pages took about half a minute to save. The second run took under a second, because they were in the [cache](/docs/api/basics/cache), and cached pages don’t count against your quota.`
    ]
  },
  how: {
    title: 'How to turn a documentation site into Markdown files',
    intro:
      'The examples read the docs of Jest, an open-source test runner. Change the address, the pattern and the selector for the ones of your site.',
    steps: [
      {
        label: '1 · List the pages of the current version',
        request: {
          url: DOCS_URL,
          params: { sitemap: { exclude: OLD_VERSIONS } },
          pro: true
        },
        note: `The address limits the list to /docs. The current version is at /docs/api and the old ones at /docs/29.7/api, so ${OLD_VERSIONS} leaves out every old page. Other docs have folders inside the current version, or a home page for each old one. There, name the versions: /docs/2.*, /docs/3.* and /docs/next* do it for the docs of Docusaurus. Look at the addresses in data.sitemap.pages before you convert anything: this is a single request. The [sitemap extractor](/tools/sitemap) shows the same list in your browser.`
      },
      {
        label: '2 · Save each page as a file',
        code: SAVE_SCRIPT,
        note: `Save it as docs.mjs, run npm install microlink.io, set MICROLINK_API_KEY to your key, and start it with node docs.mjs. It prints “${CURRENT_PAGES} of ${CURRENT_PAGES} pages saved”, and the folder has the paths of the site: /docs/api is markdown/docs/api.md. A page that fails is listed at the end and doesn’t stop the others.`
      },
      {
        label: '3 · Or do it with one crawl',
        request: {
          url: DOCS_URL,
          params: {
            crawl: { exclude: OLD_VERSIONS, limit: 40 },
            markdown: {
              selector: CONTENT_SELECTOR,
              toc: false
            },
            meta: false
          },
          pro: true
        },
        note: 'The same list and the same selector, with nothing running on your side. The [crawl method](/docs/sdk/methods/crawl) of the JavaScript SDK waits until the crawl ends and returns its pages, each with its Markdown in data.markdown. In other languages, the first answer says that the crawl is pending. Send the same request again after the seconds in its Retry-After header, and when the crawl ends the pages are in data.crawl.pages. The [crawl guide](/docs/guides/common/crawl-a-site) has the script that waits and reads them.'
      }
    ],
    params: [
      {
        name: 'sitemap',
        href: '/docs/api/parameters/sitemap',
        note: 'The pages of a site, with include and exclude patterns. One request for up to 10,000 pages by default.'
      },
      {
        name: 'markdown.selector',
        href: '/docs/api/parameters/markdown/selector',
        note: 'The element with the content. The one here fits sites made with Docusaurus. In others it is often article or main.'
      },
      {
        name: 'markdown.exclude',
        href: '/docs/api/parameters/markdown/exclude',
        note: 'Elements to remove first, such as an “Edit this page” link.'
      },
      {
        name: 'markdown.toc',
        href: '/docs/api/parameters/markdown/toc',
        note: 'Each page starts with a table of contents. Set it to false to keep only the content.'
      },
      {
        name: 'crawl.limit',
        href: '/docs/api/parameters/crawl',
        note: 'The most pages the crawl requests. It is required, so a wrong pattern can’t spend your whole quota.'
      },
      {
        name: 'detach.webhook',
        href: '/docs/api/parameters/detach/webhook',
        note: 'Get the pages of the crawl at an address of yours when it ends. Any API key.'
      }
    ],
    outro:
      'Try the selector on one page before you run it on all of them. If the menu, the breadcrumbs or an “Edit this page” link are in the Markdown, choose a smaller element. In the Jest docs, the article element still has the breadcrumbs and that link, so the example selects .theme-doc-markdown, inside it.'
  },
  why: {
    title: 'Why start from the sitemap of the docs',
    intro:
      'The two ways read the same list and ask for the same Markdown. What changes is who does the waiting.',
    cards: [
      {
        kicker: 'The loop',
        title: 'Your script decides what happens to each page.',
        body: `Write files, skip pages you already have, or stop half way. You need a process that stays up until the end, and a number of workers that fits your plan: paid plans run ${PAID_CONCURRENCY}.`,
        note: 'For a list of addresses from many sites, use [bulk conversion](/use-cases/website-to-markdown/bulk-conversion).'
      },
      {
        kicker: 'The crawl',
        title: 'One call, and the pages wait for you.',
        body: `The API requests each page in the background and keeps the results for ${DEFAULT_TTL_HOURS} hours after the crawl ends, or for the [ttl](/docs/api/parameters/ttl) of the call that started it, which needs an API key. It leaves out the pages that robots.txt does not allow. Starting it counts as one request, each page that isn’t cached as one, and each call that checks it or reads its pages as one. With depth, cached pages count too.`,
        note: 'A [webhook](/docs/api/parameters/detach/webhook) sends you the pages, so you don’t have to check.'
      },
      {
        kicker: 'Clean files',
        title: 'Headings, code blocks and tables stay.',
        body: 'Each file keeps the structure of the page, so you can split it by heading. The script writes the address on the first line, so your search or your agent has a source to cite. Some things don’t carry over: the title of most pages, embedded videos, and the names on tabs such as npm and Yarn.',
        note: 'When not to: many docs already publish Markdown. Look for llms.txt at the root of the site, or add .md to the address of a page. If it answers, download that. For what to do with the files, see [context for an LLM](/use-cases/website-to-markdown/llm-context).'
      }
    ]
  },
  faq: [
    {
      question: 'How do I convert a whole documentation site to Markdown?',
      answer:
        'List its pages with sitemap, leave out the ones you don’t need with exclude, and request the Markdown of each one with the selector of its content. The script on this page does the three and saves a file per page. A [crawl](/crawl) does it with one call.'
    },
    {
      question:
        'How many requests does it take to convert a docs site to Markdown?',
      answer: `With the script, one for the list and one for each page, so ${
        CURRENT_PAGES + 1
      } for the ${CURRENT_PAGES} pages of the example. Cached pages are free. The free plan has ${FREE_PLAN_REQUESTS_PER_DAY} requests a day, ${FREE_PLAN_CONCURRENT_REQUESTS} at a time: enough to list the pages and try the selector on a few. The rest needs a paid plan, and the ${ENTRY_CONCURRENCY} workers of the script fit all of them.`
    },
    {
      question: 'How do I keep the Markdown up to date when the docs change?',
      answer:
        'Run the script again. Pages stay in the cache for 24 hours by default, and after that they are converted again. To convert less, use the dates of the sitemap when it has them. Each page of the list has a lastmod: keep the ones newer than your last run, and add [force: true](/docs/api/parameters/force) to their options to skip the cache. The Jest sitemap has no dates, so there every lastmod is null.'
    },
    {
      question: 'What if the documentation site has no sitemap?',
      answer:
        'You still get a list, but only with the links of the page you send. Send the page that links to the most others, usually the index of the docs, and check the total. The list keeps only the addresses under the one you send. To reach pages that nothing on that page links to, send a crawl with [depth](/docs/api/parameters/crawl#depth) set to 2 or more: it follows the links of each page, up to a depth of 5.'
    },
    {
      question:
        'Can I convert docs that are built with JavaScript to Markdown?',
      answer:
        'Yes. When a page needs it, the API opens it in a browser and converts what the browser shows. If the content arrives late, add [waitForSelector](/docs/api/parameters/waitForSelector). See [pages rendered with JavaScript](/use-cases/website-to-markdown/javascript-rendered-pages).'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'the docs as files',
    body: 'Start with your free API key: list the pages of your docs, try the selector on one, and convert the rest when the result looks right.',
    href: '/crawl',
    label: 'Convert your docs'
  },
  howTo: {
    name: 'How to turn a documentation site into Markdown files',
    steps: [
      {
        title: 'List the pages of the current version',
        description:
          'Request the address of the docs with sitemap, and leave out the old versions with an exclude pattern.'
      },
      {
        title: 'Save each page as a file',
        description:
          'Request the Markdown of each page with the selector of its content, several at a time, and write it to a file with the path of the page.'
      },
      {
        title: 'Or do it with one crawl',
        description:
          'Send the same address, pattern and selector with crawl and a limit, then read the Markdown of every page when it ends.'
      }
    ]
  }
}
