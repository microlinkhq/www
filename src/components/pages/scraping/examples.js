const API_KEY_PLACEHOLDER = 'YOUR_API_TOKEN'

const BOOK_PAGE =
  'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html'

const LIST_EXAMPLE = {
  id: 'list',
  title: 'A list of products',
  description:
    'A shop page becomes a list. One rule finds every product, and the rules inside it read each one.',
  request: {
    url: 'https://books.toscrape.com',
    data: {
      books: {
        selectorAll: '.product_pod',
        attr: {
          title: { selector: 'h3 a', attr: 'title' },
          price: { selector: '.price_color', attr: 'text', type: 'price' },
          url: { selector: 'h3 a', attr: 'href', type: 'url' }
        }
      }
    },
    meta: false
  },
  response: {
    books: [
      {
        title: 'A Light in the Attic',
        price: { amount: 51.77, currency: 'GBP', symbol: '£' },
        url: BOOK_PAGE
      },
      '… 19 more'
    ]
  }
}

export const RULE_EXAMPLES = [
  LIST_EXAMPLE,
  {
    id: 'fields',
    title: 'One rule per field',
    description:
      'Name the field, point at it with a CSS selector, and say what to read. An image comes back with its size and dimensions.',
    request: {
      url: BOOK_PAGE,
      data: {
        title: { selector: 'h1', attr: 'text' },
        image: { selector: '#product_gallery img', attr: 'src', type: 'image' }
      },
      meta: false
    },
    response: {
      title: 'A Light in the Attic',
      image: {
        url: 'https://books.toscrape.com/media/cache/fe/72/fe72f0532301ec28892ae79a629a293c.jpg',
        type: 'jpg',
        size: 31047,
        height: 395,
        width: 318,
        size_pretty: '31 kB'
      }
    }
  },
  {
    id: 'fallback',
    title: 'Fallbacks, tried in order',
    description:
      'Not every product has the same markup. Give a field several rules, and the first one that finds a value wins.',
    request: {
      url: 'https://askomdch.com/product/anchor-bracelet/',
      data: {
        price: [
          { selector: '.sale-badge', attr: 'text', type: 'price' },
          { selector: '.summary .price ins', attr: 'text', type: 'price' }
        ]
      },
      meta: false
    },
    response: { price: { amount: 10, currency: null, symbol: '$' } }
  }
]

export const TYPE_EXAMPLES = [
  {
    id: 'types',
    title: 'Prices, numbers and checked values',
    description:
      'A value that fails its check comes back as null, so bad data never looks like good data.',
    request: {
      url: BOOK_PAGE,
      data: {
        price: {
          selector: '.product_main .price_color',
          attr: 'text',
          type: 'price'
        },
        reviews: {
          selector: '.table tr:last-child td',
          attr: 'text',
          type: 'number'
        },
        genre: {
          selector: '.breadcrumb li:nth-child(3)',
          attr: 'text',
          type: ['enum', ['Poetry', 'Fiction']]
        },
        stock: {
          selector: '.product_main .instock',
          attr: 'text',
          type: ['range', { min: 0, max: 500 }]
        },
        upc: {
          selector: '.table tr:first-child td',
          attr: 'text',
          type: ['pattern', '^[a-z0-9]{16}$']
        }
      },
      meta: false
    },
    response: {
      price: { amount: 51.77, currency: 'GBP', symbol: '£' },
      reviews: 0,
      genre: 'Poetry',
      stock: 22,
      upc: 'a897fe39b1053632'
    }
  },
  {
    id: 'contacts',
    title: 'Emails and phone numbers',
    description:
      'One rule reads the whole page. The number is written there without a country code, so the rule says which country to try.',
    request: {
      url: 'https://web.mit.edu/contact/',
      data: {
        emails: { selector: 'body', type: 'email' },
        phones: { selector: 'body', type: ['phone', { country: 'US' }] }
      },
      meta: false
    },
    response: {
      emails: ['admissions@mit.edu', 'gradadmissions@mit.edu', '… 2 more'],
      phones: ['+16172531000']
    }
  }
]

export const BROWSER_EXAMPLES = [
  {
    id: 'wait',
    title: 'JavaScript pages that load late',
    description:
      'This page builds its list with JavaScript, three seconds after it opens. Name an element to wait for, and the rules run once it is there.',
    request: {
      url: 'https://quotes.toscrape.com/js-delayed/?delay=3000',
      waitForSelector: '.quote',
      data: {
        quotes: {
          selectorAll: '.quote',
          attr: {
            author: { selector: '.author', attr: 'text' },
            text: { selector: '.text', attr: 'text' }
          }
        }
      },
      meta: false
    },
    response: {
      quotes: [
        {
          author: 'Albert Einstein',
          text: '“The world as we have created it is a process of our thinking. …'
        },
        {
          author: 'J.K. Rowling',
          text: '“It is our choices, Harry, that show what we truly are, …'
        },
        '… 8 more'
      ]
    }
  },
  {
    id: 'click',
    title: 'A click before the rules',
    description:
      'This page starts with an empty list and a button that adds to it. The request presses the button, and the rule reads what appears.',
    request: {
      url: 'https://the-internet.herokuapp.com/add_remove_elements/',
      click: '.example button',
      data: { added: { selectorAll: '#elements button', attr: 'text' } },
      meta: false
    },
    response: { added: ['Delete'] }
  },
  {
    id: 'network',
    title: 'Scroll, and keep the data the page loads',
    description:
      'Often the page gets its data as JSON. Match the address and you get each response, with no selector to maintain. Here the scroll loads a second batch. Each response is shortened here: you also get its headers and the full body. It needs an API key, and the free one works: sign in before you press\u00a0play.',
    request: {
      url: 'https://quotes.toscrape.com/scroll',
      apiKey: API_KEY_PLACEHOLDER,
      network: 'https://quotes.toscrape.com/api/*',
      waitForSelector: '.quote',
      scroll: '.footer',
      meta: false
    },
    response: {
      network: [
        {
          url: 'https://quotes.toscrape.com/api/quotes?page=1',
          status: 200,
          body: { has_next: true, page: 1 }
        },
        {
          url: 'https://quotes.toscrape.com/api/quotes?page=2',
          status: 200,
          body: { has_next: true, page: 2 }
        }
      ]
    }
  },
  {
    id: 'bot-protection',
    title: 'Pages behind bot protection',
    description:
      'A test page that shows a Cloudflare check to every visitor. With an API key, the free one included, the request is tried again through a proxy, with nothing to set. To run it here, sign in before you press\u00a0play.',
    request: {
      url: 'https://www.scrapingcourse.com/cloudflare-challenge',
      apiKey: API_KEY_PLACEHOLDER,
      data: { title: { selector: 'h2', attr: 'text' } },
      meta: false
    },
    response: { title: 'You bypassed the Cloudflare challenge! :D' }
  }
]

export const LIVE_EXAMPLES = [
  ...RULE_EXAMPLES,
  ...TYPE_EXAMPLES,
  ...BROWSER_EXAMPLES
]
