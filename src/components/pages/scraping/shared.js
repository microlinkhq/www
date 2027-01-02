import React from 'react'
import { colors } from 'theme'
import { Link } from 'components/elements/Link'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

export const ACCENT = colors.violet7

export const META = {
  title: 'Web Scraping API: Turn Any Page into JSON',
  description:
    'The web scraping API for apps and AI agents. Write CSS selector rules, get typed JSON from any page, browser and proxy included. One call is one request.',
  structuredName: 'Microlink Web Scraping API',
  structuredDescription:
    'An API that opens a web page and returns the fields you ask for as typed JSON, with CSS selector rules, checked values, background responses, browser actions and automatic proxy resolution.',
  keywords: [
    'web scraping api',
    'scraping api',
    'data extraction api',
    'website to json',
    'css selector scraping',
    'javascript scraping api'
  ],
  about: [
    {
      name: 'Web scraping',
      sameAs: 'https://en.wikipedia.org/wiki/Web_scraping'
    },
    {
      name: 'Data extraction',
      sameAs: 'https://en.wikipedia.org/wiki/Data_extraction'
    }
  ]
}

export const HERO = {
  title: 'Web scraping API',
  titleAccent: 'for any page',
  description:
    'Turn any URL into structured JSON for your app or AI agent. Name the fields, point CSS selectors at them, and get typed data back.',
  cta: 'scraping:hero'
}

export const HOW = {
  title: 'Send a URL. Get JSON back.',
  caption:
    'You send a URL and the fields you want. Microlink opens the page, runs a browser when the page needs one, applies your rules, and answers with JSON.'
}

export const EXAMPLES = {
  title: 'Scrape any page with CSS selectors.',
  caption: (
    <>
      Each field is a name, a selector and what to take from it. Click, scroll
      or wait first, in the same request. See{' '}
      <Link href='/docs/api/parameters/data'>every rule option</Link>, or send
      your own code with <Link href='/function'>functions</Link>.
    </>
  )
}

export const TYPES = {
  title: 'Typed data, already checked.',
  caption:
    'A type turns text into a value your code can use, and checks it on the way.',
  rows: [
    {
      type: 'number',
      returns: 'A number, read from the text around it',
      href: '/docs/api/parameters/data#numbers-and-prices'
    },
    {
      type: 'price',
      returns: 'The amount, the currency code and the symbol',
      href: '/docs/api/parameters/data#prices-with-currency'
    },
    {
      type: 'phone',
      returns:
        'Phone numbers in international format, for up to five countries',
      href: '/docs/api/parameters/data#phone-numbers'
    },
    {
      type: 'email',
      returns: 'Every email address in the text',
      href: '/docs/api/parameters/data'
    },
    {
      type: 'enum',
      returns: 'The value, when it is on your list',
      href: '/docs/api/parameters/data#values-from-a-list'
    },
    {
      type: 'range',
      returns: 'The number, when it is between your limits',
      href: '/docs/api/parameters/data#numbers-in-a-range'
    },
    {
      type: 'pattern',
      returns: 'The text, when it matches your pattern',
      href: '/docs/api/parameters/data#text-that-matches-a-pattern'
    }
  ]
}

export const OUTPUTS = {
  title: 'JSON, Markdown and HTML in one request.',
  caption:
    'Rules are one way to read a page. Add any of these to the same call, and it still counts as one request.',
  items: [
    {
      title: 'Markdown',
      href: '/markdown',
      description: 'The main content, ready for a language model.'
    },
    {
      title: 'Text',
      href: '/text',
      description: 'The words on the page, with no markup.'
    },
    {
      title: 'HTML',
      href: '/html',
      description: 'The page after its JavaScript ran.'
    },
    {
      title: 'Metadata',
      href: '/metadata',
      description: 'Title, description, image, author and date.'
    },
    {
      title: 'Screenshot',
      href: '/screenshot',
      description: 'The screen, the full page or one element.'
    },
    {
      title: 'PDF',
      href: '/pdf',
      description: 'The page as a document.'
    },
    {
      title: 'Media',
      href: '/media',
      description: 'Direct links to the video and audio files.'
    }
  ]
}

export const PRICING_CAPTION = `Each call is one request, whatever it returns. A browser, a proxy or an extra output never costs more, and cache hits are free. Start with ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests a day, no credit card.`

export const LIMITS = {
  title: 'What it doesn’t do.',
  caption: 'Better to know now than after you build on it.',
  items: [
    {
      title: 'It reads one URL per request',
      description: (
        <>
          For the pages of a site, <Link href='/crawl'>crawl</Link> runs the
          same rules on each one. For any other list, send one request for each.
        </>
      )
    },
    {
      title: 'It doesn’t follow links unless you crawl',
      description: (
        <>
          Reading a page won’t open its links to find more. To follow them, use
          crawl with a{' '}
          <Link href='/docs/api/parameters/crawl#depth'>depth</Link>. To only
          list the pages of a site, use the{' '}
          <Link href='/tools/sitemap'>sitemap tool</Link>.
        </>
      )
    },
    {
      title: 'It doesn’t guess the fields',
      description:
        'You write the selectors. The same page and rules give the same answer, but a redesign can mean new selectors.'
    },
    {
      title: 'It doesn’t sign in or solve CAPTCHAs',
      description: (
        <>
          You can send your own session with{' '}
          <Link href='/features/headers'>custom headers</Link>. A CAPTCHA you
          have to click still stops the request.
        </>
      )
    }
  ]
}

export const CTA = {
  outcome: 'turning pages into JSON',
  cta: 'scraping:footer-cta'
}

export const FAQ_CAPTION = 'What people ask before they send the first request.'

export const FAQ_ITEMS = [
  {
    question: 'What is a web scraping API?',
    text: 'A service that opens a web page for you and returns the data in it. You send a URL and the fields you want, and get JSON back. The browser, the proxies and the retries run on our side.'
  },
  {
    question: 'What is the difference between web scraping and an API?',
    answer: (
      <div>
        An API gives you the data a site chose to publish, in the format it
        chose. Web scraping reads the page a visitor sees, so it also works
        where there is no API. A web scraping API does the reading for you. Some
        pages load their data from an API of their own: you can{' '}
        <Link href='/use-cases/scraping/page-api-data'>read that JSON</Link>{' '}
        with no selectors.
      </div>
    )
  },
  {
    question: 'Can I choose the structure of the JSON?',
    text: 'Yes. The names in your rules are the names in the answer. Put rules inside a rule to get an object, and use selectorAll to get a list. You write selectors, not a JSON Schema.'
  },
  {
    question: 'Can I scrape JavaScript-rendered pages?',
    answer: (
      <div>
        Yes. Microlink runs a real browser when the page builds its content with
        JavaScript. It decides on its own, and you can force it with the{' '}
        <Link href='/docs/api/parameters/prerender'>prerender parameter</Link>.
      </div>
    )
  },
  {
    question: 'What happens when a page blocks bots?',
    answer: (
      <div>
        With an API key, the free one included, Microlink retries the request
        through a <Link href='/features/proxy'>proxy</Link>. If the page still
        refuses, you get an error that says so.
      </div>
    )
  },
  {
    question: 'What happens when a selector doesn’t match?',
    text: 'That field comes back as null and the rest of the answer is unaffected. Give the field a list of rules and each one is tried in order until one finds a value.'
  },
  {
    question: 'How much does each request cost?',
    answer: (
      <div>
        One request, whatever the call does. A browser, a proxy, a screenshot or
        several outputs don’t multiply it, and cache hits are free. The free API
        key has {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests a day. Scraping APIs
        that charge in credits add to the price for each option: compare{' '}
        <Link href='/alternative/scrapingbee'>ScrapingBee</Link>,{' '}
        <Link href='/alternative/scraperapi'>ScraperAPI</Link> and{' '}
        <Link href='/alternative/firecrawl'>Firecrawl</Link>.
      </div>
    )
  },
  {
    question: 'Can it scrape a whole website?',
    answer: (
      <div>
        Yes. <Link href='/crawl'>Crawl</Link> takes the address of a site and
        runs your rules on each page of its sitemap. Each page counts as one
        request unless it comes from the cache, and so do the call that starts
        the crawl and each one that reads it.
      </div>
    )
  },
  {
    question: 'Which languages can I use?',
    answer: (
      <div>
        Any that can send an HTTP request. There is an{' '}
        <Link href='/integrations/sdk'>SDK for JavaScript</Link>, a{' '}
        <Link href='/integrations/cli'>command line tool</Link>, and a{' '}
        <Link href='/integrations'>connector for AI agents</Link>. The call at
        the top of this page is written in several languages.
      </div>
    )
  },
  {
    question: 'Can ChatGPT or another AI agent scrape pages with it?',
    answer: (
      <div>
        Yes. Connect Microlink to{' '}
        <Link href='/integrations/chatgpt'>ChatGPT</Link>,{' '}
        <Link href='/integrations/claude'>Claude</Link> or any client that
        supports MCP, and the agent can read a page and pull out its fields on
        its own.
      </div>
    )
  },
  {
    question: 'Is web scraping legal?',
    text: 'It depends on what you collect, why, and the law that applies to you, so treat this as context and not as legal advice. Read the terms of the site before you build on its data. Names, photos and email addresses can be personal data, and collecting them falls under laws such as the GDPR. You are responsible for how you use the result.'
  }
]
