import React from 'react'

import { Link } from 'components/elements/Link'
import {
  GradientText,
  alternativeStructured,
  formatCheckedAt
} from 'components/patterns/ProductStory'
import { missing } from 'components/patterns/ProductStory/price-comparison'
import { AlternativePricingTitle } from 'components/patterns/ProductStory/alternative-section'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { formatNumber } from 'helpers/format-number'
import { planForVolume, PAID_CONCURRENCY_SPAN } from 'helpers/pro-plans'
import { CACHE_TTL_MAX } from 'helpers/plan-timeouts'

export const COMPETITOR_PRICE = 99
export const COMPETITOR_CREDITS = 100000
const TOP_UP_PRICE = 5
const TOP_UP_CREDITS = 3500
const FREE_TOP_UP_CREDITS = 2500
const COMPETITOR_CONCURRENCY = 25
export const COMPETITOR_FREE_CREDITS = 1000
export const LLM_FORMAT_SURCHARGE = 4
export const LLM_FORMAT_CREDITS = 1 + LLM_FORMAT_SURCHARGE
const DAYS_PER_MONTH = 30
const CHECKED_AT = '2026-12-30'

export const PDF_JOB_REPORTS = 2000
export const PDF_JOB_PAGES = 40
export const PDF_JOB_CREDITS = PDF_JOB_REPORTS * PDF_JOB_PAGES
export const PDF_JOB_PLAN = planForVolume(PDF_JOB_REPORTS)

export const MICROLINK_CARD_FACTS = [
  'Markdown, metadata, logo, and screenshot from the same\u00a0call',
  'Built\u2011in proxy\u00a0included',
  'Cache hits\u00a0free'
]

export const MICROLINK_CARD_FOOTNOTE = 'The same price for every\u00a0request.'

export const FIRECRAWL_CARD_FACTS = [
  `1 per page, ${LLM_FORMAT_CREDITS} with a JSON, question, or highlights\u00a0format`,
  '+1 per PDF\u00a0page',
  '2 to 7 per browser\u2011minute of\u00a0interaction'
]

export const FIRECRAWL_CARD_FOOTNOTE =
  'Below Scale, unused credits expire\u00a0monthly.'

const LLM_FORMAT_ONLY_PAGES = COMPETITOR_CREDITS / LLM_FORMAT_CREDITS
export const PLAN = planForVolume(LLM_FORMAT_ONLY_PAGES)
const PLAN_PRICE = `$${PLAN.monthlyPrice.USD}`
const PLAIN_PLAN = planForVolume(COMPETITOR_CREDITS)
const PLAIN_PLAN_PRICE = `$${PLAIN_PLAN.monthlyPrice.USD}`
export const LLM_FORMAT_PLAN_CREDITS =
  PLAN.reqsPerMonthTotal * LLM_FORMAT_CREDITS
const LLM_FORMAT_TOP_UPS = Math.ceil(
  (LLM_FORMAT_PLAN_CREDITS - COMPETITOR_CREDITS) / TOP_UP_CREDITS
)
const LLM_FORMAT_COMPETITOR_PRICE =
  COMPETITOR_PRICE + LLM_FORMAT_TOP_UPS * TOP_UP_PRICE
const FREE_REQUESTS_PER_MONTH = formatNumber(
  FREE_PLAN_REQUESTS_PER_DAY * DAYS_PER_MONTH
)

export const DIRECT_ANSWER = `Microlink is a Firecrawl alternative for long PDFs and structured data: one request per URL, at one flat price, proxy included. Firecrawl adds 1 credit per PDF page and ${LLM_FORMAT_SURCHARGE} per page to extract JSON with AI, but it is the better pick for scanned PDFs or plain pages at\u00a0volume.`

const PDF_JOB_MATH = `Converting ${formatNumber(
  PDF_JOB_REPORTS
)} reports of ${PDF_JOB_PAGES} pages a month takes at least ${formatNumber(
  PDF_JOB_CREDITS
)} Firecrawl credits, which fit its $${COMPETITOR_PRICE} Standard plan. On Microlink that is ${formatNumber(
  PDF_JOB_REPORTS
)} requests, the $${PDF_JOB_PLAN.monthlyPrice.USD} ${
  PDF_JOB_PLAN.name
}\u00a0plan.`

export const LAST_VERIFIED = formatCheckedAt(CHECKED_AT)
export const FREE_CREDITS_LABEL = formatNumber(COMPETITOR_FREE_CREDITS)

const PLAIN_MATH = `For plain pages alone Firecrawl Standard costs less: ${formatNumber(
  COMPETITOR_CREDITS
)} a month fit in it at $${COMPETITOR_PRICE}, and on Microlink they take ${
  PLAIN_PLAN.name
} at\u00a0${PLAIN_PLAN_PRICE}.`

const CREDIT_MATH = `If ${
  PLAN.reqsPerMonth
} monthly pages all ask for a JSON, question, or highlights format, that is ${
  PLAN.reqsPerMonth
} × ${LLM_FORMAT_CREDITS} = ${formatNumber(
  LLM_FORMAT_PLAN_CREDITS
)} credits, more than the ${formatNumber(
  COMPETITOR_CREDITS
)} in the $${COMPETITOR_PRICE} Standard plan. With $${TOP_UP_PRICE} top\u2011ups of ${formatNumber(
  TOP_UP_CREDITS
)} credits, Standard comes to $${LLM_FORMAT_COMPETITOR_PRICE} a\u00a0month, while Microlink ${
  PLAN.name
} covers ${PLAN.reqsPerMonth} requests for ${PLAN_PRICE}. ${PLAIN_MATH}`

export const PRICE_COMPARISON = {
  title: (
    <AlternativePricingTitle
      lead='One request price.'
      highlight={'Same price for every\u00a0format.'}
    />
  ),
  caption: `Microlink\u00a0${PLAN.name} bills requests: ${
    PLAN.reqsPerMonth
  } for ${PLAN_PRICE}\u00a0per\u00a0month. Firecrawl\u00a0Standard bills credits: ${formatNumber(
    COMPETITOR_CREDITS
  )} for $${COMPETITOR_PRICE}\u00a0per\u00a0month, and the output format sets the credits per\u00a0page.`,
  microlink: {
    plan: PLAN,
    cta: 'alternative-firecrawl:pricing',
    secondaryHref: '/markdown',
    secondaryLabel: 'Explore the Markdown API',
    items: [
      'Markdown, metadata, logo, and screenshot in one request',
      'Adblock and cookie-banner removal on by default'
    ]
  },
  competitor: {
    name: 'Firecrawl Standard',
    price: COMPETITOR_PRICE,
    quota: COMPETITOR_CREDITS,
    unit: 'credits',
    items: [
      `Free plan: ${formatNumber(COMPETITOR_FREE_CREDITS)}\u00a0credits/month`,
      `${COMPETITOR_CONCURRENCY} concurrent requests on this\u00a0tier`,
      '1 credit per page, enhanced proxy\u00a0included',
      `JSON, question, and highlights formats: +${LLM_FORMAT_SURCHARGE}\u00a0credits per\u00a0page`,
      `${PLAN.reqsPerMonth} pages as JSON: ${formatNumber(
        LLM_FORMAT_PLAN_CREDITS
      )}\u00a0credits, $${LLM_FORMAT_COMPETITOR_PRICE}\u00a0with\u00a0top\u2011ups`,
      missing('Unused credits don’t roll\u00a0over')
    ],
    source: 'https://www.firecrawl.dev/pricing',
    checkedAt: CHECKED_AT
  },
  note: `At ${LLM_FORMAT_CREDITS} credits per JSON page, Firecrawl Standard covers ${formatNumber(
    LLM_FORMAT_ONLY_PAGES
  )}\u00a0pages before top\u2011ups. ${PLAIN_MATH}`
}

export const CTA = {
  caption:
    'Markdown, metadata, and a screenshot for one request per URL, at one flat\u00a0price.',
  cta: 'alternative-firecrawl:footer-cta',
  links: [
    { href: '/markdown', label: 'Explore the Markdown API' },
    {
      href: '/docs/guides/content-conversion/url-to-markdown',
      label: 'Read the markdown guide'
    }
  ]
}

export const FAQ_CAPTION =
  'Credits, proxies, licenses, and migration, checked against Firecrawl’s public docs.'

export const FAQ_ITEMS = [
  {
    question: 'Is there a Firecrawl alternative with flat per-request pricing?',
    answer: (
      <>
        <div>
          Yes, Microlink charges one flat price per request, whatever the
          request does. Firecrawl bills in credits that multiply: a basic scrape
          is 1 credit, JSON, question, and highlights formats add{' '}
          {LLM_FORMAT_SURCHARGE} per page, PDFs add 1 per PDF page, search costs
          2 per 10 results, and browser interaction costs 2 to 7 per minute. Its
          CSS rules, emails, and phone numbers add&nbsp;nothing.
        </div>
        <div>
          On Microlink, routing through the{' '}
          <Link href='/features/proxy'>built&#8209;in&nbsp;proxy</Link>,
          extracting metadata, or returning markdown never changes what a
          request costs. Cache hits are free on&nbsp;top.
        </div>
      </>
    )
  },
  {
    question: 'Does Firecrawl’s enhanced proxy cost extra?',
    answer: (
      <>
        <div>
          No. Firecrawl’s docs bill an enhanced proxy request at the same
          1&nbsp;credit as a basic one, and an <b>auto</b> escalation from basic
          to enhanced is not charged twice. Credits still multiply with the
          output you ask for. {CREDIT_MATH}
        </div>
        <div>
          Every Microlink API key, free included, has the built-in proxy routing
          and <Link href='/features/antibot'>antibot&nbsp;detection</Link> at
          the flat request price, and no output format changes what a
          request&nbsp;costs.
        </div>
      </>
    )
  },
  {
    question: 'Does Microlink return LLM-ready markdown like Firecrawl?',
    answer: (
      <>
        <div>
          Yes. One GET request returns any URL as clean markdown. See the{' '}
          <Link href='/docs/guides/content-conversion/url-to-markdown'>
            URL&nbsp;to&nbsp;markdown&nbsp;guide
          </Link>
          . Because <Link href='/docs/api/parameters/adblock'>adblock</Link>{' '}
          ships enabled by default, ads, trackers, and cookie banners are
          stripped before conversion, so the markdown arrives free of consent
          noise.
        </div>
        <div>
          The token math matters for LLM workloads: markup, scripts and styles
          are dropped, so the same page costs about 80% fewer tokens than
          raw&nbsp;HTML.
        </div>
      </>
    )
  },
  {
    question: 'Can Microlink convert PDFs and office documents like Firecrawl?',
    text: `Yes. Point the same request at a web page, a PDF, or a docx, xlsx, or pptx file. Microlink converts the document to an HTML DOM at fetch time, so the identical markdown request works across all of them. A YouTube URL even returns the video’s caption transcript as the markdown body. Firecrawl parses PDFs and office files too, web\u2011hosted or local; the difference is the price of a\u00a0PDF. ${PDF_JOB_MATH} Scanned PDFs are the exception: Firecrawl reads them with OCR, and Microlink needs a PDF with a text\u00a0layer.`
  },
  {
    question: 'Which Firecrawl scrape formats can I move to Microlink?',
    answer: (
      <>
        <div>
          Emails, phone numbers, links, images, HTML, and Markdown each become
          one <Link href='/docs/api/parameters/data'>data</Link> rule, and all
          of them fit in one request. CSS rules from the <b>parse</b> format
          become data rules too, and those can also return a price with its
          currency, check a value against a list, a range, or a pattern, or
          convert it with a function you write. The <b>dedupe</b> option of
          images becomes an image rule with <b>dedupe</b>. The function and{' '}
          <b>dedupe</b> need an API key, and the free one&nbsp;works.
        </div>
        <div>
          The <b>network</b> format becomes the{' '}
          <Link href='/docs/api/parameters/network'>network</Link> parameter,
          which returns every response header and needs an API key. The{' '}
          <b>json</b> format with a prompt has no equivalent: you write the
          selectors&nbsp;yourself.
        </div>
      </>
    )
  },
  {
    question: 'What about crawling, search, and monitoring?',
    answer: (
      <>
        <div>
          Both crawl a site. Microlink’s <Link href='/crawl'>crawl</Link>{' '}
          requests the pages in its sitemap, and follows links when you set a
          depth. Firecrawl follows links too. Monitoring is Firecrawl’s
          territory: Microlink does not watch pages for&nbsp;changes.
        </div>
        <div>
          Search is covered: <Link href='/search'>Microlink&nbsp;Search</Link>{' '}
          returns normalized JSON for AI agents across 10 surfaces, where every
          result exposes a lazy <b>.markdown()</b> helper to expand top matches
          into LLM&#8209;ready content. You can limit web, news, video, and
          image results <Link href='/docs/guides/search/filters'>by date</Link>,
          and all but news by site too. Many dates are estimates, above all in
          news and videos, so results can fall outside&nbsp;yours.
        </div>
      </>
    )
  },
  {
    question: 'How do the open-source licenses compare (MIT and AGPL)?',
    text: 'Both companies develop in the open, with different licenses. Firecrawl’s core is AGPL-3.0, a copyleft license that requires publishing your modifications if you serve the software to users. Microlink’s core libraries (Browserless, Metascraper, and MQL) are MIT-licensed: read, fork, embed, or self-host them with no copyleft\u00a0obligations.'
  },
  {
    question: 'How do I migrate from Firecrawl’s scrape endpoint to Microlink?',
    answer: (
      <>
        <div>
          Swap the authenticated POST for a plain GET. Firecrawl’s{' '}
          <b>formats: ["markdown"]</b> becomes{' '}
          <b>data.markdown.attr=markdown</b> (add <b>embed=markdown</b> to
          receive raw markdown instead of JSON), and the metadata Firecrawl
          returns alongside the content is included in Microlink’s standard
          response by&nbsp;default.
        </div>
        <div>
          Screenshots, headers, and browser automation map to query parameters
          too. Start from the{' '}
          <Link href='/docs/guides/content-conversion/url-to-markdown'>
            markdown&nbsp;guide
          </Link>{' '}
          and adapt one request at a&nbsp;time.
        </div>
      </>
    )
  },
  {
    question: 'What other Firecrawl alternatives are there?',
    answer: (
      <div>
        Tavily and Exa for search, Apify for ready&#8209;made scrapers, Crawl4AI
        to run it yourself, and Jina&nbsp;Reader and ScrapingBee for single
        pages. Our{' '}
        <Link href='/blog/firecrawl-alternatives'>
          list of Firecrawl alternatives
        </Link>{' '}
        says what each one bills and when to pick&nbsp;it.
      </div>
    )
  },
  {
    question: 'How do the free tiers compare?',
    text: `Firecrawl’s free plan is ${formatNumber(
      COMPETITOR_FREE_CREDITS
    )} credits every month with 2 concurrent requests and no card, and a card buys ${formatNumber(
      FREE_TOP_UP_CREDITS
    )} more for $${TOP_UP_PRICE}. That is more monthly volume than Microlink’s free tier of ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, about ${FREE_REQUESTS_PER_MONTH} over a ${DAYS_PER_MONTH}-day month. Microlink’s free plan renews daily and needs no credit card, so one heavy test session never locks you out until the next billing cycle. The free API key takes a minute to get and the built-in proxy is included, so blocked pages work from the first\u00a0request.`
  }
]

export const LIVE_MARKDOWN_ORIGIN = 'markdown.microlink.io'

export const LIVE_MARKDOWN_PREFIX = 'https://www.'

export const LIVE_MARKDOWN_DOMAIN = 'firecrawl.dev'

export const LIVE_MARKDOWN_TARGET = `${LIVE_MARKDOWN_PREFIX}${LIVE_MARKDOWN_DOMAIN}`

export const LIVE_MARKDOWN_URL = `https://${LIVE_MARKDOWN_ORIGIN}/${LIVE_MARKDOWN_TARGET}`

const COMPARISON_DATA = [
  {
    feature: 'Flat pricing (no credit\u00a0multipliers)',
    microlink: true,
    firecrawl: false,
    note: 'Firecrawl: JSON, question, and highlights formats +4 credits per page, PDFs +1 per PDF page, search 2 credits per 10 results, browser interaction 2 to 7 per\u00a0minute.'
  },
  {
    feature: 'Free API key that renews\u00a0daily',
    microlink: true,
    firecrawl: false,
    note: `Firecrawl’s free plan refills ${FREE_CREDITS_LABEL} credits once a month, and its keyless access has a daily limit per IP address. Microlink’s free plan is ${FREE_PLAN_REQUESTS_PER_DAY} requests/day, renews daily, no credit\u00a0card.`
  },
  {
    feature: 'Rate\u00a0limit',
    microlink: `${PAID_CONCURRENCY_SPAN}\u00a0concurrent on paid\u00a0plans`,
    firecrawl: '5 to 100\u00a0concurrent',
    note: 'Firecrawl caps concurrency per plan: 2 Free, 5 Hobby, 25 Standard, 50 Growth, 100\u00a0Scale.'
  },
  {
    feature: 'URL to LLM\u2011ready\u00a0markdown',
    microlink: true,
    firecrawl: true
  },
  {
    feature: 'PDF parsing (PDF →\u00a0markdown)',
    microlink: true,
    firecrawl: true,
    note: 'Both also convert docx, xlsx, and pptx files. Microlink needs a text layer in the PDF; Firecrawl also reads scanned PDFs with\u00a0OCR.'
  },
  {
    feature: 'Structured data\u00a0extraction',
    href: '/scraping',
    microlink: true,
    firecrawl: true,
    note: `Both read a page with CSS\u2011selector rules at the base price. Firecrawl also takes an AI prompt or a JSON Schema, for +${LLM_FORMAT_SURCHARGE} credits per\u00a0page.`
  },
  {
    feature: 'Prices with currency and checked\u00a0values',
    microlink: true,
    firecrawl: 'Partial',
    note: `A Microlink rule returns a price with its currency, a value only when it fits a list, a range, or a pattern, or, with an API key, what your own function\u00a0returns. Firecrawl’s CSS rules return text, HTML, or an attribute. Its product format reads prices on product pages, and its JSON format takes a schema for +${LLM_FORMAT_SURCHARGE}\u00a0credits.`
  },
  {
    feature: 'Phone\u00a0numbers',
    microlink: true,
    firecrawl: true,
    note: 'Firecrawl’s docs cover international numbers. Microlink also reads local ones, for up to 5 countries you\u00a0name.'
  },
  {
    feature: 'Data a page loads in the\u00a0background',
    note: (
      <>
        Microlink’s <Link href='/docs/api/parameters/network'>network</Link>{' '}
        returns every response header and needs an API key. Firecrawl returns
        only the content type, and also matches scripts, documents, and iframes.
        Both return up to 20 bodies per page, of 2&nbsp;MiB each and 8&nbsp;MiB
        in&nbsp;all.
      </>
    ),
    microlink: true,
    firecrawl: true
  },
  {
    feature: 'Images without\u00a0duplicates',
    note: (
      <>
        Both keep the largest copy of each image. Microlink compares up to 50
        per request, from the{' '}
        <Link href='/docs/api/parameters/data#images-without-duplicates'>
          elements you select
        </Link>
        , and needs an API key. Firecrawl can also label the kind of each image,
        such as a photo, a logo, or an&nbsp;icon.
      </>
    ),
    microlink: true,
    firecrawl: true
  },
  {
    feature: 'Web search by date and\u00a0site',
    note: (
      <>
        Microlink takes a{' '}
        <Link href='/docs/guides/search/filters'>
          first day, a last day, and up to 10 domains
        </Link>
        , with no domains in news. Firecrawl also sorts by date, filters
        research papers by date, and returns the content of each result in the
        same&nbsp;call.
      </>
    ),
    microlink: true,
    firecrawl: true
  },
  {
    feature: 'Emails, links, images, text, and HTML in one\u00a0request',
    microlink: true,
    firecrawl: true,
    note: 'Firecrawl has no plain text format: the text comes as Markdown or through a CSS\u00a0rule.'
  },
  {
    feature: 'Built\u2011in rotating\u00a0proxy',
    microlink: true,
    firecrawl: true,
    note: 'Firecrawl bills its enhanced proxy at the same 1 credit as a basic request; every Microlink API key, free included, has its built-in proxy at the flat request\u00a0price.'
  },
  {
    feature: 'Open\u2011source\u00a0license',
    microlink: 'MIT core',
    firecrawl: 'AGPL\u20113.0',
    note: 'Firecrawl is AGPL\u20113.0 (copyleft); Microlink components are\u00a0MIT\u2011licensed.'
  },
  {
    feature: 'Self\u2011hostable\u00a0platform',
    microlink: 'Partial',
    firecrawl: true,
    note: 'The MIT components (Browserless, Metascraper, MQL) can be self\u2011hosted; the hosted API is\u00a0managed.'
  },
  {
    feature: 'One\u2011line GET\u00a0endpoint',
    microlink: true,
    firecrawl: true,
    note: 'markdown.microlink.io/{url} and r.firecrawl.dev/{url} both return the markdown of a\u00a0URL.'
  },
  {
    feature: 'PDF generation (URL →\u00a0PDF)',
    microlink: true,
    firecrawl: true,
    note: 'Firecrawl generates it as an action during a scrape; Microlink has a dedicated pdf\u00a0parameter.'
  },
  {
    feature: 'Async jobs +\u00a0webhooks',
    microlink: true,
    firecrawl: true,
    note: (
      <>
        Microlink runs one URL with{' '}
        <Link href='/docs/api/parameters/detach'>detach</Link> or a whole site
        with <Link href='/crawl'>crawl</Link>, and its webhook needs an API key;
        Firecrawl also runs batch&nbsp;jobs.
      </>
    )
  },
  {
    feature: 'Link\u00a0previews',
    note: (
      <>
        <Link href='/link-preview'>Link preview API</Link> returns the oEmbed
        iframe, card fields, and media in one&nbsp;call.
      </>
    ),
    microlink: true,
    firecrawl: false
  },
  { feature: 'Browser chrome\u00a0overlay', microlink: true, firecrawl: false },
  {
    feature: 'Animated capture\u00a0(MP4)',
    microlink: true,
    firecrawl: false
  },
  {
    feature: 'Direct embed (no\u00a0backend)',
    microlink: true,
    firecrawl: false
  },
  {
    feature: 'Site\u00a0mapping',
    note: (
      <>
        Microlink’s <Link href='/docs/api/parameters/sitemap'>sitemap</Link>{' '}
        lists up to 50,000 pages per request, with a cursor for more, and
        filters them by path. It reads up to 500 sitemap files, or the links of
        one page when the site has none. Firecrawl lists up to 100,000 for
        1&nbsp;credit. It also adds pages from search results and earlier
        crawls, orders them by a search text, and can leave out addresses with a
        query string, which Microlink doesn’t&nbsp;do.
      </>
    ),
    microlink: true,
    firecrawl: true
  },
  {
    feature: 'Multi\u2011page\u00a0crawling',
    href: '/crawl',
    microlink: true,
    firecrawl: true,
    note: 'Both read the sitemap and follow links. Microlink follows them when you set a depth, from\u00a01\u00a0to\u00a05.'
  },
  {
    feature: 'Change monitoring &\u00a0alerts',
    microlink: false,
    firecrawl: true
  },
  {
    feature: 'AI\u2011prompt extraction (natural\u00a0language)',
    microlink: false,
    firecrawl: true
  }
]

const WHY_SWITCH_ITEMS = [
  {
    number: '01',
    title: 'Every request costs exactly one\u00a0request',
    description: (
      <>
        Firecrawl’s credit menu multiplies: JSON, question, and highlights
        formats add <b>4 credits per page</b>, PDFs add 1 per PDF page, search
        costs 2 per 10 results, and interaction 2 to 7 per browser&#8209;minute.
        Below Scale, <b>unused credits expire monthly</b>. On Microlink, a
        request is a request: one flat price, whatever it&nbsp;returns.
      </>
    )
  },
  {
    number: '02',
    title: 'One request per document, any page\u00a0count',
    description: (
      <>
        Firecrawl bills PDF parsing <b>per PDF page</b>. Microlink converts a{' '}
        <Link href='/use-cases/website-to-markdown/documents'>
          PDF, docx, xlsx, or&nbsp;pptx
        </Link>{' '}
        file for <b>one request</b>; a PDF needs a text layer. {PDF_JOB_MATH}
      </>
    )
  },
  {
    number: '03',
    title: 'A free tier that refills every\u00a0day',
    description: (
      <>
        Firecrawl’s free plan is <b>{FREE_CREDITS_LABEL} credits per month</b>,
        more monthly volume than Microlink’s, but once spent you wait for the
        next cycle or add a card and buy&nbsp;more. Microlink’s free plan is{' '}
        <b>{FREE_PLAN_REQUESTS_PER_DAY} requests/day</b>, renews daily, no
        credit card, with proxy, headers and&nbsp;ttl.
      </>
    )
  },
  {
    number: '04',
    title: 'Markdown from pages, PDFs, and office\u00a0files',
    description: (
      <>
        The same GET request converts a web page, a <b>PDF</b>, or a{' '}
        <b>docx, xlsx, or pptx</b> document into clean markdown (about{' '}
        <b>80% fewer tokens</b> than raw HTML) with{' '}
        <Link href='/docs/api/parameters/adblock'>adblock</Link> stripping ads,
        trackers, and cookie banners before conversion by&nbsp;default.
      </>
    )
  },
  {
    number: '05',
    title: 'Caching that pays you\u00a0back',
    description: (
      <>
        Microlink caches responses with a <b>TTL of up to {CACHE_TTL_MAX}</b> on
        every API key, and <b>cache hits don’t spend your quota</b>. On
        Firecrawl, a cached result still costs 1&nbsp;credit per page, and below
        Scale the credits in your plan don’t roll&nbsp;over.
      </>
    )
  },
  {
    number: '06',
    title: 'MIT\u2011licensed core, no copyleft\u00a0strings',
    description: (
      <>
        Firecrawl’s core is <b>AGPL&#8209;3.0</b>, copyleft that requires
        publishing your modifications if you serve it to users. Microlink’s
        engine (Browserless, Metascraper, MQL) is <b>MIT-licensed</b>: embed it,
        fork it, or self&#8209;host it with no copyleft&nbsp;obligations.
      </>
    )
  }
]

const HONESTY_ITEMS = [
  {
    title: 'Plain pages at\u00a0volume',
    description: `A page with no LLM format is 1 credit, CSS rules included, so $${COMPETITOR_PRICE} covers ${formatNumber(
      COMPETITOR_CREDITS
    )} of them on Standard. Microlink ${
      PLAIN_PLAN.name
    }, the plan for that volume, is ${PLAIN_PLAN_PRICE}. If you only need markdown from many pages, Firecrawl costs\u00a0less.`
  },
  {
    title: 'Scanned\u00a0PDFs',
    description:
      'Firecrawl reads image\u2011only PDFs with OCR. Microlink needs a PDF with a text layer, so a scan has to go through OCR\u00a0first.'
  },
  {
    title: 'Discovery and change\u00a0monitoring',
    description:
      'Firecrawl bundles search\u2011and\u2011scrape in one call, orders the pages of a site by a search text, and watches pages for changes with webhook, email, and Slack alerts. Microlink lists the pages in the sitemap of a site, or the links of one page when there is none, crawls them, follows links when you set a depth, and leaves scheduling and diffing to\u00a0you.'
  },
  {
    title: 'Natural\u2011language\u00a0extraction',
    description:
      'Firecrawl extracts structured data from a plain\u2011English prompt or a JSON Schema, on top of its own CSS rules. Microlink takes CSS selectors and functions of yours: precise and deterministic, but you write\u00a0them.'
  },
  {
    title: 'Self\u2011hosting the whole\u00a0platform',
    description:
      'Firecrawl is AGPL\u20113.0 and self\u2011hostable as a platform, though its cloud version adds features the open\u2011source build lacks. Microlink open\u2011sources its MIT core libraries, but the hosted API itself is a managed\u00a0service.'
  },
  {
    title: 'A large agent\u00a0ecosystem',
    description:
      'Official SDKs for Python, Node.js, Go, Java, Ruby, Rust, .NET, PHP, and Elixir, a first\u2011class CLI, and a widely adopted MCP server make Firecrawl a familiar default in AI tooling\u00a0stacks.'
  }
]

export const META = {
  title: 'Firecrawl Alternative: Flat Price for PDFs and JSON',
  description: `Convert long PDFs and extract JSON at one flat price per request. Firecrawl adds 1 credit per PDF page and ${LLM_FORMAT_SURCHARGE} per page of AI JSON. Compare the monthly cost.`
}

export const STRUCTURED = alternativeStructured({
  slug: 'firecrawl',
  name: META.title,
  description:
    'Compare Microlink and Firecrawl for LLM-ready web data. Microlink converts URLs, PDFs, and office documents into markdown, metadata, and screenshots at a flat per-request price, with the built-in proxy included and a free tier that renews daily.',
  faqItems: FAQ_ITEMS
})

export const WHY_SWITCH = {
  caption: <>The usual reasons teams move from Firecrawl to Microlink.</>,
  items: WHY_SWITCH_ITEMS
}

export const COMPARISON = {
  caption: (
    <>
      Firecrawl facts come from its public docs and pricing page, and the last
      two rows are where it does&nbsp;more.
    </>
  ),
  columns: ['Microlink', 'Firecrawl'],
  rows: COMPARISON_DATA,
  competitorKey: 'firecrawl',
  lastVerified: LAST_VERIFIED
}

export const HONESTY = {
  title: (
    <>
      When <GradientText>Firecrawl</GradientText> is the better&nbsp;pick.
    </>
  ),
  caption:
    'Firecrawl monitors pages, reads scanned PDFs, and prices plain pages low. These are the jobs where that\u00a0wins.',
  items: HONESTY_ITEMS
}
