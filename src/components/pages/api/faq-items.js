import React from 'react'

import { Link } from 'components/elements/Link'
import { API_KEY_FAQ_ITEM } from 'components/patterns/ProductStory/api-key-faq-item'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { PAID_CONCURRENCY } from 'helpers/pro-plans'
import { CACHE_TTL_RANGE } from 'helpers/plan-timeouts'

export const FAQ_ITEMS = [
  {
    question: 'What is the Microlink API?',
    answer: (
      <>
        <div>
          A REST API that turns any URL into structured data. Call{' '}
          <Link href='/docs/api/basics/endpoint'>pro.microlink.io</Link> with
          your free API key.
        </div>
        <div>
          Metadata is returned by default. Add query parameters for{' '}
          <Link href='/screenshot'>screenshots</Link>,{' '}
          <Link href='/pdf'>PDFs</Link>, <Link href='/markdown'>markdown</Link>,{' '}
          <Link href='/embed'>embeds</Link>, or a{' '}
          <Link href='/function'>browser function</Link>.
        </div>
      </>
    )
  },
  API_KEY_FAQ_ITEM,
  {
    question: 'What can I get from one request?',
    answer: (
      <>
        <div>
          Normalized metadata by default: title, description, image, logo, and
          more, except when function is the only requested output. Set{' '}
          <b>meta=true</b> to include metadata for a function-only request.
        </div>
        <div>
          The same request can also return a screenshot, PDF, markdown, HTML,
          iframe embed, or the return value of a browser function. See{' '}
          <Link href='/docs/guides/what-is-microlink#combine-workflows-in-one-call'>
            combining workflows
          </Link>
          .
        </div>
        <div>
          When you only need a screenshot, PDF, markdown, HTML, or iframe, add{' '}
          <b>meta=false</b> to skip metadata, which is usually the biggest
          speedup. More in{' '}
          <Link href='/docs/guides/common/production-patterns'>
            production patterns
          </Link>
          .
        </div>
      </>
    )
  },
  {
    question: 'What does a response look like?',
    answer: (
      <>
        <div>
          JSON with a <b>status</b> field: success, fail for a problem with the
          request, or error for a server-side issue. The payload lives in{' '}
          <b>data</b>.
        </div>
        <div>
          Failed requests add a <b>code</b> such as EINVALURL or ERATE and a
          human-readable message. See the{' '}
          <Link href='/docs/api/basics/format'>response format</Link> and{' '}
          <Link href='/docs/api/basics/error-codes'>error codes</Link>.
        </div>
      </>
    )
  },
  {
    question: 'Can I use the API URL directly as an image or file?',
    answer: (
      <>
        <div>
          Yes. Add <Link href='/docs/api/parameters/embed'>embed</Link> with the
          field you want, such as <b>embed=screenshot.url</b>, and the API
          answers with that asset instead of JSON.
        </div>
        <div>
          The request URL then works as an img src, an og:image, or a PDF
          download link. Keep API keys out of those URLs. See{' '}
          <Link href='/docs/guides/screenshot/embedding'>
            embedding screenshots
          </Link>
          .
        </div>
      </>
    )
  },
  {
    question: 'How is this different from running Puppeteer myself?',
    answer: (
      <>
        <div>You do not run browsers, proxies, caches, or a fleet.</div>
        <div>
          Pages that need rendering run in an{' '}
          <Link href='/features/isolation'>isolated browser context</Link>,
          every API key brings a{' '}
          <Link href='/features/proxy'>residential proxy</Link> for sites that
          block you, and responses are cached at the{' '}
          <Link href='/features/ttl'>edge</Link>. Cache hits are free.
        </div>
      </>
    )
  },
  {
    question: 'When is Microlink not the right fit?',
    answer: (
      <>
        <div>
          When you need to crawl thousands of pages by following links, drive a
          live browser session interactively, or fetch static HTML that needs no
          rendering.
        </div>
        <div>
          A crawler, a local Puppeteer or Playwright instance, or a plain HTTP
          client fits those better. See{' '}
          <Link href='/docs/guides/what-is-microlink#when-something-else-is-better'>
            when something else is better
          </Link>
          .
        </div>
      </>
    )
  },
  {
    question: 'How does caching work?',
    answer: (
      <>
        <div>
          Every response is cached for 24 hours by default, and the{' '}
          <b>x-cache-status</b> header tells you whether it was a MISS, a HIT, a
          STALE copy refreshing in the background, or a BYPASS. Cache hits are
          free and fast. Add{' '}
          <Link href='/docs/api/parameters/force'>force</Link> to skip the
          cache.
        </div>
        <div>
          With any API key, <Link href='/features/ttl'>ttl</Link> sets anything
          from {CACHE_TTL_RANGE} and{' '}
          <Link href='/docs/api/parameters/staleTtl'>staleTtl</Link> serves the
          cached copy while a fresh one is fetched. See the{' '}
          <Link href='/docs/guides/common/caching'>caching guide</Link>.
        </div>
      </>
    )
  },
  {
    question: 'What happens when a site blocks the request?',
    answer: (
      <>
        <div>
          On the free endpoint, a site behind antibot protection returns the{' '}
          <b>EPROXYNEEDED</b> error.
        </div>
        <div>
          With an API key, Microlink{' '}
          <Link href='/features/antibot'>
            names the antibot or CAPTCHA provider
          </Link>{' '}
          that blocked you and retries the same request through a{' '}
          <Link href='/features/proxy'>residential proxy</Link> automatically.
          See the <Link href='/docs/guides/common/proxy'>proxy guide</Link>.
        </div>
      </>
    )
  },
  {
    question: 'What is included on the free plan?',
    answer: (
      <>
        <div>
          {' '}
          {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests per day on{' '}
          <Link href='/free'>every product</Link>, Search, proxy, headers and
          ttl included, no credit card.
        </div>
        <div>
          <Link href='/features/adblock'>Adblock</Link> and cookie-banner
          dismissal are on by default. Paid plans add quota. See{' '}
          <Link href='/pricing'>pricing</Link>.
        </div>
      </>
    )
  },
  {
    question: 'How do I know how much quota is left?',
    answer: (
      <>
        <div>
          All requests return <b>x-rate-limit-limit</b>,{' '}
          <b>x-rate-limit-remaining</b>, and <b>x-rate-limit-reset</b>. The free
          endpoint reports the daily window. With an API key the response
          reports your plan quota, resets daily on the free key and at the start
          of the next month in UTC on paid plans, and can lag the live counter
          by a few minutes. Past the limit you get HTTP 429 with the ERATE code.
        </div>
        <div>
          There is no per-minute rate limit; paid plans run {PAID_CONCURRENCY}.
          On paid plans you are notified at 80% of your plan, and requests pause
          at 100% with no overage fees. See{' '}
          <Link href='/docs/guides/common/production-patterns#handle-rate-limits-gracefully'>
            handling rate limits
          </Link>
          .
        </div>
      </>
    )
  },
  {
    question: 'How do I authenticate?',
    answer: (
      <>
        <div>
          Send your API key as the <b>x-api-key</b> request header to{' '}
          <Link href='https://pro.microlink.io'>pro.microlink.io</Link>.
        </div>
        <div>
          Do not put the key in frontend code. Use a proxy that allowlists your
          domains, as shown in{' '}
          <Link href='/docs/api/basics/authentication'>authentication</Link>.
        </div>
      </>
    )
  },
  {
    question: 'Where is the documentation?',
    answer: (
      <>
        <div>
          The API reference lives in the{' '}
          <Link href='/docs/api/getting-started/overview'>docs</Link>.
        </div>
        <div>
          <Link href='/docs/guides'>Guides</Link> cover workflows, starting with{' '}
          <Link href='/docs/guides/what-is-microlink'>what Microlink is</Link>{' '}
          and how a request works. The{' '}
          <Link href='/docs/sdk/getting-started/overview'>SDK</Link> has its own
          docs, and the <Link href='/openapi.json'>OpenAPI spec</Link> is
          machine-readable.
        </div>
      </>
    )
  },
  {
    question: 'Do you offer an enterprise API?',
    answer: (
      <>
        <div>
          Yes. Business is the self-serve API with invoicing, net 30, NDA, DPA,
          and a named contact.
        </div>
        <div>
          Enterprise is a dedicated environment with your own endpoint, browser
          pool, storage, and CDN. Every paid plan has a 99.9% uptime SLA, and
          only Enterprise backs it with service credits. See{' '}
          <Link href='/enterprise'>Business & Enterprise</Link>.
        </div>
      </>
    )
  }
]
