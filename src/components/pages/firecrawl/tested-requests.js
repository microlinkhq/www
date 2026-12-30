const API_KEY_PLACEHOLDER = 'YOUR_API_TOKEN'

const CONTACT_PAGE = 'https://www.iana.org/contact'
const BOOK_PAGE =
  'https://books.toscrape.com/catalogue/a-light-in-the-attic_1000/index.html'

export const TESTED_AT = '2026-12-30'

export const TESTED_REQUESTS = [
  {
    id: 'phones',
    title: 'Phone numbers, for one or several countries',
    description:
      'The page writes its number as 617\u2011253\u20111000, without a country code. The list tells the API which countries to try, in order, up to\u00a0five.',
    request: {
      url: 'https://web.mit.edu/contact/',
      data: {
        phones: {
          selector: 'body',
          type: ['phone', { country: ['US', 'GB'] }]
        }
      },
      meta: false
    },
    response: { phones: ['+16172531000'] }
  },
  {
    id: 'price',
    title: 'A price with its currency',
    description:
      'The page shows £51.77. The rule returns a number you can compare and a currency\u00a0code.',
    request: {
      url: BOOK_PAGE,
      data: {
        price: {
          selector: '.product_main .price_color',
          attr: 'text',
          type: 'price'
        }
      },
      meta: false
    },
    response: { price: { amount: 51.77, currency: 'GBP', symbol: '£' } }
  },
  {
    id: 'checked-values',
    title: 'Values checked against a list, a range, or a pattern',
    description:
      'A value comes back only when it passes its check. One that fails comes back as\u00a0null.',
    request: {
      url: BOOK_PAGE,
      data: {
        genre: {
          selector: '.breadcrumb li:nth-child(3)',
          attr: 'text',
          type: ['enum', ['Poetry', 'Fiction']]
        },
        price: {
          selector: '.product_main .price_color',
          attr: 'text',
          type: ['range', { min: 10, max: 100 }]
        },
        code: {
          selector: '.table tr:first-child td',
          attr: 'text',
          type: ['pattern', '^[a-z0-9]{16}$']
        }
      },
      meta: false
    },
    response: { genre: 'Poetry', price: 51.77, code: 'a897fe39b1053632' }
  },
  {
    id: 'own-function',
    title: 'A value converted by your own function',
    description:
      'The page says “In stock (22 available)”, and the function returns the number. It needs an API key, and the free one works: sign in before you press\u00a0play.',
    request: {
      apiKey: API_KEY_PLACEHOLDER,
      url: BOOK_PAGE,
      data: {
        stock: {
          selector: '.product_main .availability',
          attr: 'text',
          type: 'text => Number(text.match(/[0-9]+/)[0])'
        }
      },
      meta: false
    },
    response: { stock: 22 }
  },
  {
    id: 'images',
    title: 'Images without duplicates',
    description:
      'The page links to the same painting in several sizes, and the rule keeps the largest. It needs an API key, and the free one works: sign in before you press\u00a0play.',
    request: {
      apiKey: API_KEY_PLACEHOLDER,
      url: 'https://commons.wikimedia.org/wiki/File:Mona_Lisa.jpg',
      data: {
        photos: {
          selectorAll: '.mw-thumbnail-link',
          attr: 'href',
          type: ['image', { dedupe: true }]
        }
      },
      meta: false
    },
    response: {
      photos: [
        'https://upload.wikimedia.org/wikipedia/commons/6/6a/Mona_Lisa.jpg'
      ]
    }
  },
  {
    id: 'network',
    title: 'The data a page loads in the background',
    description:
      'The page arrives empty and asks its own API for the quotes. You get that answer as JSON, with every response header. It needs an API key, and the free one works: sign in before you press\u00a0play.',
    request: {
      apiKey: API_KEY_PLACEHOLDER,
      url: 'https://quotes.toscrape.com/scroll',
      network: 'https://quotes.toscrape.com/api/*',
      meta: false
    },
    response: {
      network: [
        {
          url: 'https://quotes.toscrape.com/api/quotes?page=1',
          status: 200,
          headers: {
            'content-encoding': 'br',
            'content-type': 'application/json',
            date: 'Wed, 30 Dec 2026 12:51:01 GMT',
            'strict-transport-security': 'max-age=0; includeSubDomains; preload'
          },
          body: {
            has_next: true,
            page: 1,
            quotes: [
              {
                author: { name: 'Albert Einstein' },
                tags: ['change', 'deep-thoughts', 'thinking', 'world'],
                text: '“The world as we have created it is a process of our thinking.…'
              },
              '… 9 more'
            ]
          }
        }
      ]
    }
  },
  {
    id: 'whole-page',
    title: 'Emails, links, images, text, and HTML in one\u00a0request',
    description:
      'Five rules on the same page, and one request on your\u00a0plan.',
    request: {
      url: CONTACT_PAGE,
      data: {
        emails: { selector: 'body', type: 'email' },
        links: { selectorAll: 'a', attr: 'href', type: 'url' },
        images: { selectorAll: 'img', attr: 'src', type: 'url' },
        text: { attr: 'text' },
        html: { attr: 'html' }
      },
      meta: false
    },
    response: {
      emails: ['iana@iana.org'],
      links: [
        'https://www.iana.org/',
        'https://www.iana.org/domains',
        '… 26 more'
      ],
      images: [
        'https://www.iana.org/static/img/iana-logo-header.426b3ac01d35.svg'
      ],
      text: 'If you have questions regarding abuse, please see our Abuse Issues…',
      html: '<!DOCTYPE html><html><head><title>Contact Us</title>…'
    }
  }
]
