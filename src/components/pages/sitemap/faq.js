import React from 'react'
import Faq from 'components/patterns/Faq/Faq'
import { Link } from 'components/elements/Link'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { FREE_PLAN_REQUEST_TIMEOUT_SECONDS } from 'helpers/plan-timeouts'

export const TOP_FAQ_ITEMS = [
  {
    question: 'How do I find all the pages of a website?',
    answer: (
      <>
        <div>
          Paste the site URL and submit. You get the list of its pages, sorted
          by URL, with the date each one last changed when the site gives it.
        </div>
        <div>
          Copy the list, or download it as a text file, when you need it in a
          spreadsheet or a script.
        </div>
      </>
    )
  },
  {
    question: 'How does it find the sitemap?',
    answer: (
      <>
        <div>
          It reads <Link href='/robots.txt'>robots.txt</Link> and every{' '}
          <b>sitemap</b> named there. If there is none, it tries{' '}
          <Link href='/sitemap.xml'>/sitemap.xml</Link>, then
          /sitemap-index.xml.
        </div>
        <div>
          It lists the whole site even when you paste one of its pages. Paste
          the address of a sitemap file to read only that one.
        </div>
      </>
    )
  },
  {
    question: 'Does it work on a site without a sitemap?',
    answer: (
      <div>
        Yes. When there is no sitemap file, it collects the links on the home
        page and lists the ones of the same site. That list is shorter, because
        it has only the pages the home page links to.
      </div>
    )
  },
  {
    question: 'Can I extract only some URLs from a sitemap?',
    answer: (
      <>
        <div>
          Yes. Write a path in the filter, where <b>*</b> matches any text. For
          example, <b>/blog/*</b> lists the pages under the blog.
        </div>
        <div>
          Tick <b>Include subdomains</b> to list pages such as the ones of{' '}
          <b>docs.example.com</b> next to the ones of <b>example.com</b>.
        </div>
      </>
    )
  },
  {
    question: 'Is there a page limit?',
    answer: (
      <>
        <div>
          The first answer has up to 10,000 pages and the total. When there are
          more, <b>Load more</b> brings the next ones, and each time uses one
          request.
        </div>
        <div>
          It reads up to 500 sitemap files. When a site has more, a note under
          the list says how many were not read. Paste the address of one of its
          sitemap files, such as example.com/sitemap-2.xml, to list its pages.
        </div>
      </>
    )
  },
  {
    question: 'Why does it ask me to read the sitemaps again?',
    answer: (
      <>
        <div>
          The site was too slow or blocked the request, so some pages can be
          missing. <b>Read again</b> asks for them once more before you load the
          next pages, and uses one request.
        </div>
        <div>
          Without a paid plan, each try has {FREE_PLAN_REQUEST_TIMEOUT_SECONDS}
          &nbsp;seconds. The larger <Link href='/pricing'>paid plans</Link> give
          a very large site more time.
        </div>
      </>
    )
  },
  {
    question: 'Does it follow nested sitemap indexes?',
    answer: (
      <div>
        Yes. Large sites usually publish a sitemap index, a sitemap that points
        to many others. It reads those files and gives you one list without
        duplicates. A file that can’t be read is shown under the list with the
        reason.
      </div>
    )
  },
  {
    question: 'Does it check that the pages exist?',
    answer: (
      <div>
        No. It lists what the sitemap says and never opens the pages, so a
        listed page may be gone. To read one, use{' '}
        <Link href='/markdown' logoIcon>
          markdown
        </Link>
        ,{' '}
        <Link href='/html' logoIcon>
          HTML
        </Link>{' '}
        or{' '}
        <Link href='/screenshot' logoIcon>
          screenshot
        </Link>
        .
      </div>
    )
  },
  {
    question: 'What’s the difference between this and crawling a site?',
    answer: (
      <div>
        A crawler opens the pages, which takes longer. One that follows links
        also misses <b>orphan pages</b> that no link points to. This tool only
        reads the list the site already publishes, so it finds those pages too.
        It misses the pages the site left out of its sitemap. To get the content
        of the pages on the list, use <Link href='/crawl'>crawl</Link>.
      </div>
    )
  },
  {
    question: 'What can I use the list for?',
    answer: (
      <Faq.List>
        <li>
          <strong>SEO audits</strong>: see the URLs the site wants search
          engines to find
        </li>
        <li>
          <strong>Content inventories</strong>: export a checklist of published
          pages and when they changed
        </li>
        <li>
          <strong>Migrations</strong>: save the list of public URLs before you
          move a site
        </li>
        <li>
          <strong>AI agents</strong>: give an agent the list of pages before it
          reads them
        </li>
      </Faq.List>
    )
  },
  {
    question: 'Is this sitemap extractor free?',
    answer: (
      <>
        <div>
          Yes, with no account and no credit card. You get{' '}
          <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;requests per day</b>. A list of up
          to 10,000 pages uses one, and each <b>Load more</b> or{' '}
          <b>Read again</b> uses another.
        </div>
        <div>
          For more, use the <Link href='/docs/api/parameters/sitemap'>API</Link>{' '}
          with a key from any <Link href='/pricing'>paid plan</Link>.
        </div>
      </>
    )
  }
]

export const FAQ_QUESTIONS = [
  ...TOP_FAQ_ITEMS,
  {
    question: 'Other questions?',
    answer: (
      <div>
        We’re always available at{' '}
        <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link>.
      </div>
    )
  }
]
