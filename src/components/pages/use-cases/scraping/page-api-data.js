import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from '../../../../helpers/free-tier'

const CRATE_REQUEST = {
  url: 'https://crates.io/crates/serde',
  params: {
    network: 'https://crates.io/api/v1/crates/serde?*',
    meta: false
  },
  pro: true
}

export const CRATE_RESPONSE = {
  status: 'success',
  data: {
    network: [
      {
        url: 'https://crates.io/api/v1/crates/serde?include=keywords%2Ccategories%2Cdownloads%2Cdefault_version',
        status: 200,
        body: {
          crate: {
            name: 'serde',
            description: 'A generic serialization/deserialization framework',
            documentation: 'https://docs.rs/serde',
            repository: 'https://github.com/serde-rs/serde'
          }
        }
      }
    ]
  }
}

export const CONTENT = {
  slug: 'scraping/page-api-data',
  head: {
    title: 'Find a website’s API and read the JSON it returns',
    description:
      'Get the data a page loads from its own API. List its background calls, match the one you need, and read clean JSON with no selectors to maintain.'
  },
  hero: {
    title: 'Find the API of a website and get its data as JSON',
    intro:
      'To find the API of a website, open one of its pages and look at the calls it makes in the background. Product lists, search results, package registries and dashboards often arrive that way, as JSON, before the page turns them into HTML. The [Scraping API](/scraping) opens the page in a real browser and hands you those answers as they came.',
    cta: { label: 'Start with the Scraping API', href: '/scraping' }
  },
  problem: {
    eyebrow: 'The problem',
    title: 'You write selectors for data that was JSON a moment ago',
    paragraphs: [
      'The page asked its API for a list, got clean JSON, and turned it into nested tags. A scraper then takes those tags apart to rebuild the same list. Each redesign breaks the selectors, even when the data behind them did not change, and the fields the page chose not to show are gone.',
      'Calling that API yourself is the obvious shortcut, and it is the best one when it works. Often it does not: the endpoint expects a token or a cookie that the page creates when it opens, so your request is refused. You end up running a browser only to listen to its traffic.',
      'The [network parameter](/docs/api/parameters/network) does the listening for you. Send the page and a URL pattern, and you get every matching response with its URL, status, headers and parsed body. It needs an [API key](/docs/api/basics/authentication), and the free one works.'
    ]
  },
  how: {
    title: 'How to find a website’s API and read its responses',
    intro:
      'List the calls, pick one, then narrow the pattern. The [page API guide](/docs/guides/data-extraction/page-api) finds the same calls by hand, in the developer tools of your browser.',
    steps: [
      {
        label: '1 · List what the page loads',
        sdk: `const responses = await microlink.network(
  'https://crates.io/crates/serde',
  'https://*'
)

responses.forEach(({ status, url }) => console.log(status, url))
// 200 https://crates.io/api/v1/site_metadata
// 200 https://crates.io/api/v1/crates/serde/owners
// 200 https://crates.io/api/v1/crates/serde/downloads?include=versions
// …`,
        note: 'The [network method](/docs/sdk/methods/network) with a pattern this wide returns every background call, from any host. The page of this Rust package makes several, and the ones under /api/v1/crates/ carry its data.'
      },
      {
        label: '2 · Read one call',
        request: CRATE_REQUEST,
        note: 'The * stands for the part of the address that can change, here the query string. The SDK method leaves the metadata out by itself. In the other languages, meta: false does it, so the page loads once.'
      },
      {
        label: '3 · What comes back',
        language: 'json',
        code: JSON.stringify(CRATE_RESPONSE, null, 2),
        note: 'A real API response, trimmed. The full one also has the headers of the call, and a body with the downloads, the versions and the keywords of the package. The SDK method returns the network list on its own.'
      },
      {
        label: '4 · Read several calls in one request',
        sdk: `const responses = await microlink.network(
  'https://crates.io/crates/serde',
  [
    'https://crates.io/api/v1/crates/serde/owners',
    'https://crates.io/api/v1/crates/serde/downloads*'
  ]
)

const bodyOf = path => responses.find(({ url }) => url.includes(path))?.body

console.log(bodyOf('/owners').users.map(({ login }) => login).join(', '))
// dtolnay, github:serde-rs:publish

console.log(Object.keys(bodyOf('/downloads')).join(', '))
// version_downloads, versions, meta`,
        note: 'Send up to 10 patterns. Responses come in the order they arrived, which can change from one run to the next, so find each one by its URL and not by its position.'
      },
      {
        label: '5 · Scroll, and get the next batch too',
        sdk: `const responses = await microlink.network(
  'https://quotes.toscrape.com/scroll',
  'https://quotes.toscrape.com/api/quotes*',
  { waitForSelector: '.quote', scroll: '.footer' }
)

const quotes = responses.flatMap(({ body }) => body?.quotes ?? [])

console.log(responses.length, quotes.length)
// 2 20`,
        note: 'The page asks for ten more quotes when you reach its footer, so [scroll](/docs/api/parameters/scroll) brings a second response. The wait runs first: without quotes on the page, there is nothing to scroll. [click](/docs/api/parameters/click) does the same for a button that loads more.'
      }
    ],
    params: [
      {
        name: 'network',
        href: '/docs/api/parameters/network',
        note: 'One URL pattern or a list of up to 10. Each starts with the protocol, and * matches any text.'
      },
      {
        name: 'meta',
        href: '/docs/api/parameters/meta',
        note: 'false returns only the responses. With metadata on, the page loads twice.'
      },
      {
        name: 'waitForSelector',
        href: '/docs/api/parameters/waitForSelector',
        note: 'Waits for the first items before the scroll or the click.'
      },
      {
        name: 'scroll',
        href: '/docs/api/parameters/scroll',
        note: 'Brings one element into view, for pages that load more as you go down.'
      },
      {
        name: 'click',
        href: '/docs/api/parameters/click',
        note: 'Presses the elements that match a selector, for pages that load more on demand.'
      }
    ],
    outro:
      'A request returns up to 100 responses, and the body of the first 20, so replace the wide pattern of step 1 with a narrow one before you go live. An empty list means that nothing matched: the [guide](/docs/guides/data-extraction/page-api#when-the-list-is-empty) lists what to check.'
  },
  why: {
    title: 'Why the page’s own data beats its HTML',
    intro:
      'The site already did the work of structuring it. You read the source instead of its last rendering.',
    cards: [
      {
        kicker: 'No selectors',
        title: 'A redesign does not break it.',
        body: 'New class names and a new layout change the HTML, not the call behind it. You depend on one address and on the names of its fields, which tend to move less often.',
        note: 'When the content is already in the HTML, [typed rules](/use-cases/scraping/website-to-json) are simpler, and you choose the shape of the result.'
      },
      {
        kicker: 'More fields',
        title: 'You get what the page does not show.',
        body: 'An API often sends more than the design has room for: ids, dates, exact numbers instead of rounded ones. They are all in the body, already typed.',
        note: 'The headers of a response are the site’s own and can hold cookies or tokens. Do not publish them.'
      },
      {
        kicker: 'One request',
        title: 'Many responses count as one.',
        body: 'A request with network counts as one request, whatever the number of calls it returns. The browser and the wait for each answer are included.',
        note: 'When not to: it reads only the calls the page makes by itself, and it cannot send one of its own. If the endpoint answers without the page, [read the JSON endpoint directly](/use-cases/scraping/json-endpoints), with no browser.'
      }
    ]
  },
  faq: [
    {
      question: 'How do I find the API of a website?',
      answer:
        'Open a page of the site and list its background calls. Do it in the Network tab of your browser with the Fetch/XHR filter on, or send the page to Microlink with network set to https://* and read the addresses that come back.'
    },
    {
      question: 'Can I get a page’s XHR and fetch responses without Puppeteer?',
      answer:
        'Yes. The [network parameter](/docs/api/parameters/network) opens the page in a browser that Microlink runs and returns the responses that match your pattern. There is no browser for you to host and no event listener to write.'
    },
    {
      question: 'Do I need an API key to read a page’s background calls?',
      answer: `Yes, and the free one works. It includes ${FREE_PLAN_REQUESTS_PER_DAY} requests per day and runs ${FREE_PLAN_CONCURRENT_REQUESTS} at a time. Without a key, the request fails before the page opens.`
    },
    {
      question: 'Why is the network list empty?',
      answer:
        'No call matched the pattern. Without a *, the pattern has to match the whole address, query string included. Some pages also wait for a scroll or a click before they ask for data, so add that action to the request.'
    },
    {
      question: 'Can I read the API of a page behind a login?',
      answer:
        'Yes, for pages you have access to. Send your session cookie as a request header together with a cacheKey, and the page makes the calls it makes for you. [Pages behind a login](/docs/api/parameters/network#pages-behind-a-login) shows the request and which hosts get the cookie.'
    }
  ],
  cta: {
    headlinePrefix: 'Ready to read',
    headlineAccent: 'the data behind the page',
    body: 'One page, one pattern, and the JSON the site already prepared. The free API key is enough to start.',
    href: '/scraping',
    label: 'Get the page data'
  },
  howTo: {
    name: 'How to find a website’s API and get its data',
    steps: [
      {
        title: 'List what the page loads',
        description:
          'Send the page with network set to https://* and read the address of every background call.'
      },
      {
        title: 'Read one call',
        description:
          'Replace the wide pattern with the address you need, with * in place of the parts that change, and set meta to false.'
      },
      {
        title: 'Read several calls',
        description:
          'Send a list of up to 10 patterns in one request and find each response by its URL.'
      },
      {
        title: 'Load more',
        description:
          'Wait for the first items, then add scroll or click so the page asks for the next batch, and get those responses too.'
      }
    ]
  }
}
