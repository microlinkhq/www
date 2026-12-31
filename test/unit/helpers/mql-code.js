import { runInNewContext } from 'node:vm'
import { expect, test, describe } from 'vitest'
import { mqlCode, sdkCall, sdkPreamble } from '../../../src/helpers/mql-code'

describe('mql-code', () => {
  const testUrl = 'https://github.com'

  test('should generate code snippets for a basic URL', () => {
    const result = mqlCode(testUrl)

    expect(result).toHaveProperty('CLI')
    expect(result).toHaveProperty('cURL')
    expect(result).toHaveProperty('JavaScript')
    expect(result).toHaveProperty('Python')
    expect(result).toHaveProperty('Ruby')
    expect(result).toHaveProperty('PHP')
    expect(result).toHaveProperty('Golang')
  })

  test('should generate correct CLI command', () => {
    const result = mqlCode(testUrl)
    expect(result.CLI).toBe('microlink https://github.com')
  })

  test('should generate correct curl command', () => {
    const result = mqlCode(testUrl)
    expect(result.cURL).toBe(`curl -G "https://api.microlink.io" \\
  -d "url=https://github.com"`)
  })

  test('should generate correct JavaScript code', () => {
    const result = mqlCode(testUrl)
    expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.metadata('https://github.com')`)
  })

  test('should generate JavaScript code with options', () => {
    const result = mqlCode(testUrl, {
      screenshot: { type: 'jpeg', quality: 100 },
      fullPage: true
    })
    expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.metadata('https://github.com', {
  screenshot: {
    type: "jpeg",
    quality: 100
  },
  fullPage: true
})`)
  })

  test('should handle additional options in CLI', () => {
    const result = mqlCode(testUrl, { screenshot: true, fullPage: true })
    expect(result.CLI).toBe(
      'microlink https://github.com --screenshot --fullPage'
    )
  })

  test('nested objects support in CLI', () => {
    const result = mqlCode(testUrl, {
      screenshot: { type: 'jpeg', quality: 100 },
      fullPage: true
    })
    expect(result.CLI).toBe(
      'microlink https://github.com --screenshot.type jpeg --screenshot.quality 100 --fullPage'
    )
  })

  test('nested objects support in curl', () => {
    const result = mqlCode(testUrl, {
      screenshot: { type: 'jpeg', quality: 100 },
      fullPage: true
    })
    expect(result.cURL).toBe(`curl -G "https://api.microlink.io" \\
  -d "url=https://github.com" \\
  -d "screenshot.type=jpeg" \\
  -d "screenshot.quality=100" \\
  -d "fullPage=true"`)
  })

  test('should handle additional options in curl', () => {
    const result = mqlCode(testUrl, { screenshot: true, fullPage: true })
    expect(result.cURL).toBe(`curl -G "https://api.microlink.io" \\
  -d "url=https://github.com" \\
  -d "screenshot=true" \\
  -d "fullPage=true"`)
  })

  test('should handle string options in CLI', () => {
    const result = mqlCode(testUrl, { viewport: '1920x1080' })
    expect(result.CLI).toBe('microlink https://github.com --viewport 1920x1080')
  })

  test('should handle quotes in CLI parameter values', () => {
    const result = mqlCode('https://microlink.io', {
      function: '({ page }) => page.evaluate("jQuery.fn.jquery")',
      scripts: ['https://code.jquery.com/jquery-3.5.0.min.js']
    })
    expect(result.CLI).toBe(
      'microlink https://microlink.io --function \'({ page }) => page.evaluate("jQuery.fn.jquery")\' --scripts.0 https://code.jquery.com/jquery-3.5.0.min.js'
    )
  })

  test('should handle values with spaces in CLI', () => {
    const result = mqlCode(testUrl, {
      function: '({ page }) => page.title()',
      device: 'iPhone 12 Pro'
    })
    expect(result.CLI).toBe(
      "microlink https://github.com --function '({ page }) => page.title()' --device 'iPhone 12 Pro'"
    )
  })

  test('should throw error for invalid URL', () => {
    expect(() => mqlCode()).toThrow(
      'URL parameter is required and must be a string'
    )
    expect(() => mqlCode(123)).toThrow(
      'URL parameter is required and must be a string'
    )
    expect(() => mqlCode('')).toThrow(
      'URL parameter is required and must be a string'
    )
  })

  test('should generate different code snippets', () => {
    const result = mqlCode(testUrl)

    expect(result.JavaScript).not.toBe(result.Python)
    expect(result.Python).not.toBe(result.Ruby)
    expect(result.CLI).not.toBe(result.cURL)
  })

  test('should generate valid code snippets for all languages', () => {
    const result = mqlCode(testUrl)

    Object.entries(result).forEach(([language, code]) => {
      expect(typeof code).toBe('string')
      expect(code.length).toBeGreaterThan(0)

      if (language === 'JavaScript') {
        expect(code).toContain("'https://github.com'")
      } else {
        const containsUrl =
          code.includes('https://github.com') ||
          code.includes('https%3A%2F%2Fgithub.com')
        expect(containsUrl).toBe(true)
      }
    })
  })

  describe('sdkPreamble', () => {
    test('produces an executable preamble without apiKey', () => {
      expect(sdkPreamble()).toBe(`import createClient from 'microlink.io'

const microlink = createClient()`)
    })

    test('reads the key from the environment', () => {
      expect(sdkPreamble(true)).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })`)
    })
  })

  describe('function emission in JavaScript', () => {
    test('should emit function with the code as a raw literal', () => {
      const result = mqlCode(testUrl, {
        function: '({ page }) => page.evaluate("jQuery.fn.jquery")'
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { value } = await microlink.function(
  'https://github.com',
  ({ page }) => page.evaluate("jQuery.fn.jquery")
)`)
    })

    test('should keep single quotes inside the raw function literal', () => {
      const result = mqlCode(testUrl, {
        function: "({ page }) => page.evaluate('jQuery.fn.jquery')"
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { value } = await microlink.function(
  'https://github.com',
  ({ page }) => page.evaluate('jQuery.fn.jquery')
)`)
    })

    test('should keep mixed quote types inside the raw function literal', () => {
      const result = mqlCode(testUrl, {
        function:
          '({ page }) => page.evaluate("jQuery.fn.jquery") && page.evaluate(\'version\')'
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { value } = await microlink.function(
  'https://github.com',
  ({ page }) => page.evaluate("jQuery.fn.jquery") && page.evaluate('version')
)`)
    })

    test('should keep a short function call on a single line', () => {
      const result = mqlCode(testUrl, { function: '() => 42' })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { value } = await microlink.function('https://github.com', () => 42)`)
    })

    test('should let function() destructure profiling without leaking into CLI', () => {
      const result = mqlCode(testUrl, {
        function: '({ page }) => page.title()',
        binding: '{ profiling }',
        meta: false
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { profiling } = await microlink.function(
  'https://github.com',
  ({ page }) => page.title()
)`)
      expect(result.CLI).not.toContain('binding')
    })

    test('should pass remaining options as the third function argument', () => {
      const result = mqlCode('https://microlink.io', {
        function: '({ page }) => page.evaluate("jQuery.fn.jquery")',
        scripts: ['https://code.jquery.com/jquery-3.5.0.min.js']
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { value } = await microlink.function(
  'https://microlink.io',
  ({ page }) => page.evaluate("jQuery.fn.jquery"),
  {
    scripts: [
      "https://code.jquery.com/jquery-3.5.0.min.js"
    ]
  }
)`)
    })

    test('should keep a page-preparation function as a string option', () => {
      const result = mqlCode(testUrl, {
        screenshot: true,
        function: '({ page }) => page.click("#btn")'
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const data = await microlink.screenshot('https://github.com', {
  function: '({ page }) => page.click("#btn")'
})`)
    })
  })

  describe('SDK method translation in JavaScript', () => {
    test('meta object is sent by the metadata call', () => {
      const result = mqlCode(testUrl, {
        meta: { title: true, description: true }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.metadata('https://github.com', {
  meta: {
    title: true,
    description: true
  }
})`)
    })

    test('an empty brand object enables the brand in every example', () => {
      expect(mqlCode(testUrl, { brand: {} })).toEqual(
        mqlCode(testUrl, { brand: true })
      )
    })

    test('meta: true is the default, so the metadata call leaves it out', () => {
      expect(mqlCode(testUrl, { meta: true }).JavaScript).toContain(
        "const data = await microlink.metadata('https://github.com')"
      )
    })

    test('filter still resolves to a plain metadata call', () => {
      const result = mqlCode(testUrl, { filter: 'title,description' })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.metadata('https://github.com')`)
    })

    test('embed field is dropped from the screenshot call', () => {
      const result = mqlCode(testUrl, {
        screenshot: true,
        embed: 'screenshot.url'
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.screenshot('https://github.com')`)
    })

    test('screenshot passes shared options through', () => {
      const result = mqlCode(testUrl, {
        screenshot: true,
        waitForTimeout: 3000
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.screenshot('https://github.com', {
  waitForTimeout: 3000
})`)
    })

    test('pdf options are un-nested', () => {
      const result = mqlCode(testUrl, {
        pdf: { format: 'A4', margin: '0.35cm' }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.pdf('https://github.com', {
  format: "A4",
  margin: "0.35cm"
})`)
    })

    test('combined pdf and screenshot emit both calls in author order', () => {
      const result = mqlCode('https://example.com', {
        meta: false,
        pdf: { format: 'a4', landscape: true, scale: 0.6, pageRanges: '1-2' },
        screenshot: true,
        adblock: true
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const pdf = await microlink.pdf('https://example.com', {
  format: "a4",
  landscape: true,
  scale: 0.6,
  pageRanges: "1-2",
  adblock: true
})

const screenshot = await microlink.screenshot('https://example.com', {
  adblock: true
})`)
    })

    test('combined screenshot and pdf keep screenshot first', () => {
      const result = mqlCode(testUrl, { screenshot: true, pdf: true })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const screenshot = await microlink.screenshot('https://github.com')

const pdf = await microlink.pdf('https://github.com')`)
    })

    test('content conversion rule becomes the content method', () => {
      const result = mqlCode('https://stripe.com/docs/api', {
        data: { markdown: { attr: 'markdown' } },
        embed: 'markdown'
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const markdown = await microlink.markdown('https://stripe.com/docs/api')`)
    })

    test('content conversion keeps the selector option', () => {
      const result = mqlCode(testUrl, {
        data: { text: { selector: 'article', attr: 'text' } },
        meta: false
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const text = await microlink.text('https://github.com', {
  selector: "article"
})`)
    })

    describe('markdown and text shorthands', () => {
      const sdkAndCli = options => {
        const { JavaScript, CLI } = mqlCode(testUrl, options)
        return { JavaScript, CLI }
      }

      test.each([
        [
          { markdown: true, meta: false, embed: 'markdown' },
          {
            data: { markdown: { attr: 'markdown' } },
            meta: false,
            embed: 'markdown'
          }
        ],
        [
          { markdown: { selector: 'main' }, meta: false },
          {
            data: { markdown: { selector: 'main', attr: 'markdown' } },
            meta: false
          }
        ],
        [
          { markdown: { selector: 'main', toc: false }, meta: false },
          {
            data: {
              markdown: { selector: 'main', toc: false, attr: 'markdown' }
            },
            meta: false
          }
        ],
        [
          { text: { selector: 'article' }, meta: false },
          {
            data: { text: { selector: 'article', attr: 'text' } },
            meta: false
          }
        ],
        [
          { markdown: true, data: { title: { selector: 'h1' } }, meta: false },
          {
            data: { title: { selector: 'h1' }, markdown: { attr: 'markdown' } },
            meta: false
          }
        ],
        [
          { markdown: true, data: null, meta: false },
          { data: { markdown: { attr: 'markdown' } }, meta: false }
        ],
        [{ markdown: false }, {}]
      ])('%j writes the SDK and CLI of its data rule', (shorthand, rule) => {
        expect(sdkAndCli(shorthand)).toEqual(sdkAndCli(rule))
      })

      test.each([
        [{ markdown: 'yes' }, 'markdown: "yes"'],
        [{ markdown: null }, 'markdown: null'],
        [{ text: ['main'] }, 'text: [\n    "main"\n  ]'],
        [
          {
            markdown: true,
            data: { markdown: { selector: 'main', attr: 'markdown' } }
          },
          'markdown: true'
        ]
      ])(
        '%j stays as written, the request the API rejects',
        (options, written) => {
          expect(mqlCode(testUrl, options).JavaScript).toContain(written)
        }
      )

      test('the URL snippets send the shorthand as written', () => {
        const { cURL, Python } = mqlCode(testUrl, {
          markdown: { selector: 'main' },
          meta: false
        })
        expect(cURL).toContain('-d "markdown.selector=main"')
        expect(cURL).not.toContain('data.markdown')
        expect(Python).toContain('"markdown.selector": "main"')
      })

      test('uses the markdown method in the SDK and the CLI', () => {
        const { JavaScript, CLI } = mqlCode(testUrl, {
          markdown: true,
          meta: false,
          embed: 'markdown'
        })
        expect(JavaScript).toContain(
          "const markdown = await microlink.markdown('https://github.com')"
        )
        expect(CLI).toBe('microlink markdown https://github.com')
      })

      test('passes the markdown trim options to the markdown method', () => {
        const { JavaScript, CLI } = mqlCode('https://docs.stripe.com/api', {
          markdown: {
            selector: 'main',
            exclude: ['nav', 'footer'],
            toc: false,
            images: false,
            links: false
          },
          meta: false
        })
        expect(JavaScript).toContain(
          "const markdown = await microlink.markdown('https://docs.stripe.com/api', {"
        )
        expect(JavaScript).toContain('toc: false,')
        expect(JavaScript).not.toContain('attr')
        expect(CLI).toBe(
          "microlink markdown https://docs.stripe.com/api --selector main --exclude 'nav,footer' --toc false --images false --links false"
        )
      })

      test('passes chunk to the markdown method', () => {
        const { JavaScript, CLI } = mqlCode('https://docs.stripe.com/api', {
          markdown: { selector: 'main', chunk: true },
          meta: false
        })
        expect(JavaScript).toContain(
          "const markdown = await microlink.markdown('https://docs.stripe.com/api', {"
        )
        expect(JavaScript).toContain('chunk: true')
        expect(JavaScript).not.toContain('attr')
        expect(CLI).toBe(
          'microlink markdown https://docs.stripe.com/api --selector main --chunk'
        )
      })

      test('passes the chunk size and overlap to the markdown method', () => {
        const { JavaScript, CLI } = mqlCode('https://docs.stripe.com/api', {
          markdown: { selector: 'main', chunk: { tokens: 1024, overlap: 128 } },
          meta: false
        })
        expect(JavaScript).toContain(
          "const markdown = await microlink.markdown('https://docs.stripe.com/api', {"
        )
        expect(JavaScript).toContain('tokens: 1024')
        expect(JavaScript).toContain('overlap: 128')
        expect(CLI).toBe(
          'microlink markdown https://docs.stripe.com/api --selector main --chunk.tokens 1024 --chunk.overlap 128'
        )
      })

      test('sends an empty chunk object as chunk true, as the SDK does', () => {
        for (const options of [
          { markdown: { selector: 'main', chunk: {} }, meta: false },
          {
            data: {
              markdown: { selector: 'main', attr: 'markdown', chunk: {} }
            },
            meta: false
          }
        ]) {
          const { JavaScript, CLI, cURL, Python } = mqlCode(
            'https://docs.stripe.com/api',
            options
          )
          expect(JavaScript).toContain('chunk: true')
          expect(CLI).toBe(
            'microlink markdown https://docs.stripe.com/api --selector main --chunk'
          )
          expect(cURL).toContain('chunk=true')
          expect(Python).toContain('chunk": "true"')
        }
      })

      test('leaves an empty chunk object alone in a function request', () => {
        for (const options of [
          { function: '({ markdown }) => markdown', markdown: { chunk: {} } },
          {
            function: '({ data }) => data',
            data: { markdown: { attr: 'markdown', chunk: {} } }
          }
        ]) {
          const { JavaScript, cURL } = mqlCode(testUrl, options)
          expect(JavaScript).toContain('chunk: {}')
          expect(JavaScript).not.toContain('chunk: true')
          expect(cURL).not.toContain('chunk=true')
        }
      })

      test('leaves an empty chunk object alone on a rule that is not markdown', () => {
        const { cURL } = mqlCode('https://docs.stripe.com/api', {
          data: { body: { selector: 'main', attr: 'text', chunk: {} } },
          meta: false
        })
        expect(cURL).not.toContain('chunk')
      })

      test('passes type to the markdown method', () => {
        const { JavaScript, CLI } = mqlCode('https://docs.stripe.com/api', {
          markdown: { selector: 'main', type: 'string' },
          meta: false
        })
        expect(JavaScript).toContain('microlink.markdown(')
        expect(CLI).toBe(
          'microlink markdown https://docs.stripe.com/api --selector main --type string'
        )
      })

      test('passes selectorAll to the text method', () => {
        const { JavaScript, CLI } = mqlCode(testUrl, {
          text: { selectorAll: 'h1' },
          meta: false,
          embed: 'text'
        })
        expect(JavaScript).toContain(
          "const text = await microlink.text('https://github.com', {"
        )
        expect(CLI).toBe('microlink text https://github.com --selectorAll h1')
      })

      test('a rule named markdown without attr markdown stays an extract rule', () => {
        const { JavaScript } = mqlCode(testUrl, {
          data: { markdown: { selector: 'h1' } },
          meta: false
        })
        expect(JavaScript).toContain('microlink.extract(')
      })

      test('a function request keeps markdown as its argument', () => {
        const { JavaScript } = mqlCode(testUrl, {
          function: '({ markdown }) => markdown',
          markdown: true
        })
        expect(JavaScript).toContain('microlink.function(')
        expect(JavaScript).toContain('markdown: true')
      })
    })

    test('emails collection rule becomes the emails method', () => {
      const result = mqlCode('https://microlink.io', {
        data: { emails: { selector: 'html', attr: 'html', type: 'email' } }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const emails = await microlink.emails('https://microlink.io')`)
    })

    test('links collection rule becomes the links method', () => {
      const result = mqlCode('https://microlink.io/docs', {
        data: { links: { selectorAll: 'a', attr: 'href', type: 'url' } }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const links = await microlink.links('https://microlink.io/docs')`)
    })

    test('emails collection keeps a selector override', () => {
      const result = mqlCode('https://example.com', {
        data: { emails: { selector: 'footer', attr: 'html', type: 'email' } }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const emails = await microlink.emails('https://example.com', {
  selector: "footer"
})`)
    })

    test('phones collection rule becomes the phones method', () => {
      const result = mqlCode('https://microlink.io', {
        data: { phones: { selector: 'body', type: 'phone' } }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const phones = await microlink.phones('https://microlink.io')`)
      expect(result.CLI).toBe('microlink phones https://microlink.io')
    })

    test('the country of a phone rule becomes an option of the phones method', () => {
      const result = mqlCode('https://example.com', {
        data: {
          phones: {
            selector: 'footer',
            type: ['phone', { country: ['US', 'ES'] }]
          }
        }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const phones = await microlink.phones('https://example.com', {
  selector: "footer",
  country: [
    "US",
    "ES"
  ]
})`)
      expect(result.CLI).toBe(
        'microlink phones https://example.com --selector footer --country US --country ES'
      )
    })

    test.each([
      [
        ['phone', { country: 'US' }],
        'microlink phones https://a.com --country US'
      ],
      [['phone'], 'microlink phones https://a.com'],
      [['phone', null], 'microlink phones https://a.com'],
      [
        ['phone', { country: 'US', region: 'MA' }],
        'microlink extract https://a.com --data \'{"phones":{"selector":"body","type":["phone",{"country":"US","region":"MA"}]}}\''
      ]
    ])('the CLI example of a phone rule with type %j', (type, command) => {
      const { CLI } = mqlCode('https://a.com', {
        data: { phones: { selector: 'body', type } }
      })
      expect(CLI).toBe(command)
    })

    test.each([
      [{ emails: { selector: 'body', type: ['phone', { country: 'US' }] } }],
      [{ phones: { selector: 'body', type: ['enum', ['US']] } }],
      [{ phones: { selector: 'body', type: 'email' } }],
      [{ phones: null }],
      [{ phones: { type: 'phone' } }],
      [{ phones: { selectorAll: 'a', type: 'phone' } }],
      [{ phones: { selector: 'body', type: 'phone', country: 'US' } }],
      [{ phones: { selector: 'body', type: 'phone', evaluate: 'a' } }],
      [
        {
          emails: {
            selector: 'html',
            attr: 'html',
            type: 'email',
            evaluate: 'a'
          }
        }
      ],
      [
        {
          emails: {
            selector: 'html',
            attr: 'html',
            type: ['email', { country: 'US' }]
          }
        }
      ],
      [{ phones: { selector: 'body' } }],
      [
        {
          phones: { selector: 'body', type: 'phone' },
          title: { selector: 'h1' }
        }
      ]
    ])('%j stays an extract call', data => {
      expect(mqlCode('https://a.com', { data }).JavaScript).toContain(
        'await microlink.extract('
      )
    })

    test('a phone rule keeps the attribute it reads', () => {
      const { JavaScript, CLI } = mqlCode('https://a.com', {
        data: { phones: { selector: 'a', attr: 'href', type: 'phone' } }
      })
      expect(JavaScript).toContain('selector: "a",\n  attr: "href"')
      expect(CLI).toBe(
        'microlink phones https://a.com --selector a --attr href'
      )
    })

    test('shared options stay next to the country', () => {
      const { JavaScript, CLI } = mqlCode('https://a.com', {
        data: {
          phones: { selector: 'body', type: ['phone', { country: 'US' }] }
        },
        ttl: '1d'
      })
      expect(JavaScript).toContain('country: "US",\n  ttl: "1d"')
      expect(CLI).toBe('microlink phones https://a.com --ttl 1d --country US')
    })

    test('data rules become extract with shared options as third argument', () => {
      const result = mqlCode(testUrl, {
        data: { title: { selector: 'main h1', attr: 'text' } },
        meta: false,
        waitUntil: 'domcontentloaded'
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const { title } = await microlink.extract('https://github.com', {
  title: {
    selector: "main h1",
    attr: "text"
  }
}, {
  waitUntil: "domcontentloaded"
})`)
    })

    test('embed field narrows the extract destructuring', () => {
      const result = mqlCode(testUrl, {
        data: { json: { attr: 'json' } },
        embed: 'json'
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const { json } = await microlink.extract('https://github.com', {
  json: {
    attr: "json"
  }
})`)
    })

    test('insights true emits technologies and lighthouse', () => {
      const result = mqlCode(testUrl, { insights: true })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const technologies = await microlink.technologies('https://github.com')

const report = await microlink.lighthouse('https://github.com')`)
    })

    test('insights subset emits only the selected method', () => {
      const result = mqlCode(testUrl, {
        insights: { technologies: true, lighthouse: false }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const technologies = await microlink.technologies('https://github.com')`)
    })

    test('video becomes the video method', () => {
      const result = mqlCode('https://vimeo.com/571394002', { video: true })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.video('https://vimeo.com/571394002')`)
    })

    test('audio becomes the audio method', () => {
      const result = mqlCode('https://soundcloud.com/tycho/tycho-awake', {
        audio: true
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.audio('https://soundcloud.com/tycho/tycho-awake')`)
    })

    test('insights with both selections false sends them in the metadata call', () => {
      const result = mqlCode(testUrl, {
        insights: { technologies: false, lighthouse: false }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.metadata('https://github.com', {
  insights: {
    technologies: false,
    lighthouse: false
  }
})`)
    })

    test('insights as an empty object still emits both calls', () => {
      const result = mqlCode(testUrl, { insights: {} })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const technologies = await microlink.technologies('https://github.com')

const report = await microlink.lighthouse('https://github.com')`)
    })

    test('urls with quotes and backslashes are escaped in the snippet', () => {
      const result = mqlCode("https://example.com/o'brien", {
        screenshot: true
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.screenshot('https://example.com/o\\'brien')`)
    })

    test('iframe becomes embed', () => {
      const result = mqlCode(testUrl, { iframe: true })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const { html } = await microlink.embed('https://github.com')`)
    })

    test('iframe with palette emits embed and metadata', () => {
      const result = mqlCode(testUrl, { iframe: true, palette: true })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const { html } = await microlink.embed('https://github.com')

const { image, logo } = await microlink.metadata('https://github.com', {
  palette: true
})`)
    })

    test('palette stays a metadata option with the data binding', () => {
      const result = mqlCode(testUrl, { palette: true })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.metadata('https://github.com', {
  palette: true
})`)
    })

    test('headers become forwarded x-api-header transport headers', () => {
      const result = mqlCode(testUrl, {
        screenshot: true,
        headers: { 'Accept-Language': 'es-ES', userAgent: 'googlebot' }
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const data = await microlink.screenshot('https://github.com', {
  headers: {
    "x-api-header-accept-language": "es-ES",
    "x-api-header-user-agent": "googlebot"
  }
})`)
      expect(result.CLI).toBe(
        'microlink screenshot https://github.com --headers.Accept-Language es-ES --headers.userAgent googlebot'
      )
    })

    test('function forwards extra named arguments as options', () => {
      const result = mqlCode(testUrl, {
        function: '({ page, greetings }) => page.evaluate(greetings)',
        greetings: 'hello world'
      })

      expect(result.JavaScript).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const { value } = await microlink.function(
  'https://github.com',
  ({ page, greetings }) => page.evaluate(greetings),
  {
    greetings: "hello world"
  }
)`)
    })
  })

  describe('URL encoding in curl commands', () => {
    test('should URL encode values with spaces in curl commands', () => {
      const result = mqlCode(testUrl, {
        function: '({ page }) => page.evaluate("jQuery.fn.jquery")',
        scripts: ['https://code.jquery.com/jquery-3.5.0.min.js']
      })

      expect(result.cURL).toBe(`curl -G "https://pro.microlink.io" \\
  -H "x-api-key: $MICROLINK_API_KEY" \\
  -d "url=https://github.com" \\
  -d "function=(%7B%20page%20%7D)%20%3D%3E%20page.evaluate(%22jQuery.fn.jquery%22)" \\
  -d "scripts.0=https://code.jquery.com/jquery-3.5.0.min.js"`)
    })

    test('should not URL encode values without spaces in curl commands', () => {
      const result = mqlCode(testUrl, {
        screenshot: true,
        device: 'iPhone'
      })

      expect(result.cURL).toBe(`curl -G "https://api.microlink.io" \\
  -d "url=https://github.com" \\
  -d "screenshot=true" \\
  -d "device=iPhone"`)
    })

    test('should URL encode complex function parameters with spaces', () => {
      const result = mqlCode(testUrl, {
        function: '({ page }) => { const title = page.title(); return title; }'
      })

      expect(result.cURL).toContain(
        'function=(%7B%20page%20%7D)%20%3D%3E%20%7B%20const%20title%20%3D%20page.title()%3B%20return%20title%3B%20%7D'
      )
    })

    test('should handle mixed parameters with and without spaces', () => {
      const result = mqlCode(testUrl, {
        function: '({ page }) => page.title()',
        device: 'iPhone',
        fullPage: true
      })

      const curlCommand = result.cURL
      expect(curlCommand).toContain(
        'function=(%7B%20page%20%7D)%20%3D%3E%20page.title()'
      )
      expect(curlCommand).toContain('device=iPhone')
      expect(curlCommand).toContain('fullPage=true')
    })
  })

  describe('a request that uses an API key', () => {
    const READS_KEY = {
      cURL: '-H "x-api-key: $MICROLINK_API_KEY"',
      JavaScript: 'createClient({ apiKey: process.env.MICROLINK_API_KEY })',
      Python: '"x-api-key": os.environ["MICROLINK_API_KEY"]',
      Ruby: "request['x-api-key'] = ENV['MICROLINK_API_KEY']",
      PHP: '"x-api-key: " . getenv("MICROLINK_API_KEY")',
      Golang: 'req.Header.Set("x-api-key", os.Getenv("MICROLINK_API_KEY"))'
    }
    const IMPORTS_ENVIRONMENT = { Python: 'import os\n', Golang: '    "os"\n' }
    const LANGUAGES = Object.keys(READS_KEY)

    test.each(LANGUAGES)('%s reads it from the environment', language => {
      const snippet = mqlCode(testUrl, { network: 'https://github.com/*' })[
        language
      ]
      expect(snippet).toContain(READS_KEY[language])
      expect(snippet).toContain(IMPORTS_ENVIRONMENT[language] ?? '')
      if (language !== 'JavaScript') {
        expect(snippet).toContain('https://pro.microlink.io')
        expect(snippet).not.toContain('https://api.microlink.io')
      }
    })

    test.each(LANGUAGES)('%s leaves it out when none is needed', language => {
      const snippet = mqlCode(testUrl, { screenshot: true })[language]
      expect(snippet).not.toContain('MICROLINK_API_KEY')
      expect(snippet).not.toContain('pro.microlink.io')
      expect(snippet).not.toMatch(/import os|"os"/)
    })

    test.each(LANGUAGES)('%s reads it for a store that needs one', language => {
      expect(mqlCode('https://www.amazon.de/dp/B0')[language]).toContain(
        READS_KEY[language]
      )
    })

    test('never prints the key it was given', () => {
      const snippets = mqlCode(testUrl, {
        apiKey: 'my-api-key-123',
        screenshot: true
      })
      for (const snippet of Object.values(snippets)) {
        expect(snippet).not.toContain('my-api-key-123')
        expect(snippet).not.toMatch(/apiKey=|api-key=/)
      }
      expect(snippets.JavaScript).toContain(READS_KEY.JavaScript)
      expect(snippets.cURL).toBe(`curl -G "https://pro.microlink.io" \\
  -H "x-api-key: $MICROLINK_API_KEY" \\
  -d "url=https://github.com" \\
  -d "screenshot=true"`)
    })

    test('the CLI reads the same variable, so it takes no flag', () => {
      expect(
        mqlCode(testUrl, { apiKey: 'my-api-key-123', screenshot: true }).CLI
      ).toBe('microlink screenshot https://github.com')
    })
  })

  describe('quote handling in other languages', () => {
    test('should properly handle quotes in Python code with triple quotes', () => {
      const result = mqlCode(testUrl, {
        function: '({ page }) => page.evaluate("jQuery.fn.jquery")'
      })

      expect(result.Python).toContain('jQuery.fn.jquery')
      expect(result.Python).toContain('querystring = {')
      expect(result.Python).toContain('import requests')
      expect(result.Python).toContain(
        'response = requests.get(url, params=querystring, headers=headers)'
      )
      expect(result.Python).toContain('print(response.json())')
      expect(result.Python).toContain(
        "'''({ page }) => page.evaluate(\"jQuery.fn.jquery\")'''"
      )
    })

    test('should generate Ruby code with individual query parameters', () => {
      const result = mqlCode('https://microlink.io', {
        screenshot: true,
        device: 'iPhone',
        fullPage: true
      })

      expect(result.Ruby).toContain('params = {')
      expect(result.Ruby).toContain('url: "https://microlink.io"')
      expect(result.Ruby).toContain('screenshot: "true"')
      expect(result.Ruby).toContain('device: "iPhone"')
      expect(result.Ruby).toContain('fullPage: "true"')
      expect(result.Ruby).toContain('uri.query = URI.encode_www_form(params)')
      expect(result.Ruby).toContain("require 'uri'")
      expect(result.Ruby).toContain("require 'net/http'")
      expect(result.Ruby).toContain('http.use_ssl = true')
      expect(result.Ruby).toContain('response = http.request(request)')
      expect(result.Ruby).toContain('puts response.body')
    })

    test('should generate PHP code with individual query parameters', () => {
      const result = mqlCode('https://microlink.io', {
        screenshot: true,
        device: 'iPhone',
        fullPage: true
      })

      expect(result.PHP).toContain('$params = [')
      expect(result.PHP).toContain('"url" => "https://microlink.io"')
      expect(result.PHP).toContain('"screenshot" => "true"')
      expect(result.PHP).toContain('"device" => "iPhone"')
      expect(result.PHP).toContain('"fullPage" => "true"')
      expect(result.PHP).toContain('$query = http_build_query($params);')
      expect(result.PHP).toContain('$curl = curl_init();')
      expect(result.PHP).toContain('curl_setopt_array($curl, [')
      expect(result.PHP).toContain('CURLOPT_URL => $url')
      expect(result.PHP).toContain('$response = curl_exec($curl);')
      expect(result.PHP).toContain('echo $response;')
    })

    test('should handle quotes in Ruby code with individual parameters', () => {
      const result = mqlCode(testUrl, {
        function: '({ page }) => page.evaluate("jQuery.fn.jquery")'
      })

      expect(result.Ruby).toContain(
        'function: \'({ page }) => page.evaluate("jQuery.fn.jquery")\''
      )
      expect(result.Ruby).toContain('params = {')
      expect(result.Ruby).toContain('uri.query = URI.encode_www_form(params)')
      expect(result.Ruby).toContain("require 'uri'")
      expect(result.Ruby).toContain("require 'net/http'")
      expect(result.Ruby).toContain('response = http.request(request)')
      expect(result.Ruby).toContain('puts response.body')
    })

    test('should handle quotes in Golang code with backticks', () => {
      const result = mqlCode(testUrl, {
        function: '({ page }) => page.evaluate("jQuery.fn.jquery")'
      })

      expect(result.Golang).toContain(
        'fn := `({ page }) => page.evaluate("jQuery.fn.jquery")`'
      )
      expect(result.Golang).toContain('q.Set("function", fn)')
      expect(result.Golang).toContain('q.Set("url",')
      expect(result.Golang).toContain('baseURL := "https://pro.microlink.io"')
    })

    test('should generate Golang code with individual query parameters instead of encoded URL', () => {
      const result = mqlCode('https://microlink.io', {
        screenshot: true,
        device: 'iPhone',
        fullPage: true
      })

      expect(result.Golang).toContain('q.Set("url", "https://microlink.io")')
      expect(result.Golang).toContain('q.Set("screenshot", "true")')
      expect(result.Golang).toContain('q.Set("device", "iPhone")')
      expect(result.Golang).toContain('q.Set("fullPage", "true")')

      expect(result.Golang).toContain(
        'import (\n    "fmt"\n    "net/http"\n    "net/url"\n    "io"\n)'
      )
      expect(result.Golang).toContain('q := u.Query()')
      expect(result.Golang).toContain('u.RawQuery = q.Encode()')

      expect(result.Golang).not.toContain('url := "https://api.microlink.io/?')

      expect(result.Golang).not.toContain('`true`')
      expect(result.Golang).not.toContain('`iPhone`')
      expect(result.Golang).not.toContain('`https://microlink.io`')
    })

    test('should use backticks for complex parameters with quotes in Golang', () => {
      const result = mqlCode('https://microlink.io', {
        function: '({ page }) => page.evaluate("document.title")',
        selector: 'h1[title="main heading"]',
        device: 'iPhone'
      })

      expect(result.Golang).toContain(
        'fn := `({ page }) => page.evaluate("document.title")`'
      )
      expect(result.Golang).toContain(
        'selectorParam := `h1[title="main heading"]`'
      )

      expect(result.Golang).toContain('q.Set("function", fn)')
      expect(result.Golang).toContain('q.Set("selector", selectorParam)')

      expect(result.Golang).toContain('q.Set("device", "iPhone")')
    })

    test('should handle quotes in PHP code with individual parameters', () => {
      const result = mqlCode(testUrl, {
        function: '({ page }) => page.evaluate("jQuery.fn.jquery")'
      })

      expect(result.PHP).toContain(
        '"function" => \'({ page }) => page.evaluate("jQuery.fn.jquery")\''
      )
      expect(result.PHP).toContain('$params = [')
      expect(result.PHP).toContain('$query = http_build_query($params);')
      expect(result.PHP).toContain('<?php')
      expect(result.PHP).toContain('$curl = curl_init();')
      expect(result.PHP).toContain('curl_setopt_array($curl, [')
      expect(result.PHP).toContain('$response = curl_exec($curl);')
      expect(result.PHP).toContain('echo $response;')
    })
  })

  describe('snippets that run as they are copied', () => {
    const markdown = {
      data: { markdown: { attr: 'markdown' } },
      embed: 'markdown'
    }
    const selector = { data: { title: { selector: 'a[href="/x"]' } } }
    const tricky = { function: '`#{a}` "$b" \'c\' \\d & e%!\n' }

    test('quotes dotted Ruby keys', () => {
      expect(mqlCode(testUrl, markdown).Ruby).toContain(
        '  "data.markdown.attr": "markdown"'
      )
    })

    test('prints an embedded Python response as text', () => {
      const { Python } = mqlCode(testUrl, markdown)
      expect(Python).toContain('print(response.text)')
      expect(Python).not.toContain('response.json()')
    })

    test('uses the CLI command that prints the embedded field', () => {
      expect(mqlCode(testUrl, markdown).CLI).toBe(
        'microlink markdown https://github.com'
      )
    })

    test('keeps a false option in the CLI', () => {
      expect(mqlCode(testUrl, { screenshot: true, adblock: false }).CLI).toBe(
        'microlink screenshot https://github.com --adblock false'
      )
    })

    test('keeps the query of the target URL', () => {
      const { CLI, cURL } = mqlCode('https://example.com/?a=1&b=2', {
        screenshot: true
      })
      expect(CLI).toBe("microlink screenshot 'https://example.com/?a=1&b=2'")
      expect(cURL).toContain(
        '-d "url=https%3A%2F%2Fexample.com%2F%3Fa%3D1%26b%3D2"'
      )
    })

    test('sets a dotted Go parameter without a variable', () => {
      expect(mqlCode(testUrl, selector).Golang).toContain(
        '    q.Set("data.title.selector", `a[href="/x"]`)'
      )
    })

    test('numbers the items of a list, as the API client does', () => {
      const options = {
        styles: ['a, b { color: red }', 'p {}'],
        data: { title: [{ selector: 'h1' }, { selector: 'h2' }] }
      }
      const { Python } = mqlCode(testUrl, options)
      expect(Python).toContain('"styles.0": "a, b { color: red }"')
      expect(Python).toContain('"styles.1": "p {}"')
      expect(Python).toContain('"data.title.0.selector": "h1"')
      expect(Python).toContain('"data.title.1.selector": "h2"')
    })

    test('leaves out options without a value', () => {
      const snippets = mqlCode(testUrl, { device: undefined, proxy: null })
      const { JavaScript, ...queries } = snippets
      for (const snippet of Object.values(queries)) {
        expect(snippet).not.toMatch(/device|proxy/)
      }
    })

    test('escapes a value for each language', () => {
      const { CLI, cURL, Python, Ruby, PHP, Golang } = mqlCode(testUrl, tricky)
      const quoted = "'`#{a}` \"$b\" \\'c\\' \\\\d & e%!\n'"
      const escaped = '"`#{a}` \\"$b\\" \'c\' \\\\d & e%!\\n"'
      expect(Ruby).toContain(`  function: ${quoted}`)
      expect(PHP).toContain(`    "function" => ${quoted}`)
      expect(Python).toContain(`    "function": ${escaped}`)
      expect(Golang).toContain(`    q.Set("function", ${escaped})`)
      expect(CLI).toBe(
        "microlink https://github.com --function '`#{a}` \"$b\" '\"'\"'c'\"'\"' \\d & e%!\n'"
      )
      expect(cURL).toContain(
        "function=%60%23%7Ba%7D%60%20%22%24b%22%20'c'%20%5Cd%20%26%20e%25%21%0A"
      )
    })

    test.each([
      ['a line break', 'a\nb'],
      ['a backslash', 'a\\s+b'],
      ['both quotes and a backslash', 'it\'s "\\d"'],
      ['a carriage return', 'a\r\nb'],
      ['a lone carriage return', 'a\rb'],
      ['a line separator', 'a\u2028b'],
      ['a paragraph separator', 'a\u2029b'],
      [
        'a script with all of them',
        'x.replace(/{{\\s*(\\w+)\\s*}}/g, k => \'\\n\' + k)\n.then(y => "y")'
      ]
    ])(
      'a JavaScript option with %s evaluates back to the same string',
      (_, value) => {
        const { JavaScript } = mqlCode(testUrl, {
          screenshot: true,
          scripts: value
        })
        const literal = JavaScript.match(
          /microlink\.screenshot\([^,]+, (\{[\s\S]*\})\)$/
        )[1]
        expect(runInNewContext(`(${literal})`).scripts).toBe(value)
      }
    )

    test.each([
      ['Python', 'a "b"', "'''a \"b\"'''"],
      ['Python', "a 'b' c", "'''a 'b' c'''"],
      ['Python', 'a\nb', "'''a\nb'''"],
      ['Python', '"\\', '"\\"\\\\"'],
      ['Python', '"\r', '"\\"\\r"'],
      ['Python', '"\0', '"\\"\\u0000"'],
      ['Python', "'''a", "\"'''a\""],
      ['Python', "a'", '"a\'"'],
      ['Ruby', "it's\n", '"it\'s\n"'],
      ['Ruby', 'a "b"', '\'a "b"\''],
      ['Ruby', 'a\\', "'a\\\\'"],
      ['Ruby', '#avatar', "'#avatar'"],
      ['Ruby', '$a', "'$a'"],
      ['Ruby', "$a's", "'$a\\'s'"],
      ['Ruby', '"#{a}\r\n', '"\\"\\#{a}\\r\\n"'],
      ['PHP', '"#{a}\r\n', "'\"#{a}\r\n'"],
      ['Golang', 'a "b"', '`a "b"`'],
      ['Golang', 'a\\b', '`a\\b`'],
      ['Golang', 'a\nb', '`a\nb`'],
      ['Golang', '"`', '"\\"`"'],
      ['Golang', '"\r', '"\\"\\r"'],
      ['Golang', '"\0', '"\\"\\u0000"'],
      ['Golang', '"\uFEFF', '"\\"\\uFEFF"']
    ])('writes a %s string for %j', (language, value, literal) => {
      const snippet = mqlCode(testUrl, { device: value })[language]
      const assignment = {
        Python: `"device": ${literal}\n`,
        Ruby: `device: ${literal}\n`,
        PHP: `"device" => ${literal}\n`,
        Golang: literal.startsWith('`')
          ? `deviceParam := ${literal}\n`
          : `q.Set("device", ${literal})\n`
      }[language]
      expect(snippet).toContain(assignment)
    })

    test.each([
      ['https://medium.com/@a_b/c-d.html%20e:1', '%s'],
      ['https://example.com/a?b=c', "'%s'"],
      ['https://example.com/~a', "'%s'"]
    ])('quotes %s only when the shell needs it', (url, quoted) => {
      expect(mqlCode(url).CLI).toBe(`microlink ${quoted.replace('%s', url)}`)
    })

    test('joins a CLI value that starts with a dash', () => {
      expect(mqlCode(testUrl, { click: '-a b' }).CLI).toBe(
        "microlink https://github.com '--click=-a b'"
      )
    })

    test('keeps a target URL that cURL can send as it is', () => {
      const url = 'https://example.com/~a_b-c,d@e(f).html?v=1'
      expect(mqlCode(url).cURL).toContain(`-d "url=${url}"`)
    })

    test('escapes option names for each language', () => {
      const name = 'a="$#{b}!'
      const snippets = mqlCode(testUrl, {
        [name]: '"',
        _a: '"',
        B1: '"',
        '1st': true
      })
      expect(snippets.Python).toContain(`'''${name}''': '''"'''`)
      expect(snippets.Ruby).toContain(
        `  '${name}': '"',\n  _a: '"',\n  B1: '"'`
      )
      expect(snippets.Ruby).toContain('  "1st": "true"')
      expect(snippets.PHP).toContain(`    '${name}' => '"'`)
      expect(snippets.Golang).toContain(`q.Set(\`${name}\`, \`"\`)`)
      expect(snippets.Golang).toContain('q.Set("_a", _aParam)')
      expect(snippets.Golang).toContain('q.Set("B1", B1Param)')
      expect(snippets.cURL).toContain('-d "a%3D%22%24%23%7Bb%7D%21=%22"')
    })

    test.each([
      [undefined, 'response.json()'],
      ['title', 'response.text'],
      ['screenshot.url', 'response.content']
    ])('reads a Python response for embed %s', (embed, body) => {
      expect(mqlCode(testUrl, { embed }).Python).toContain(`print(${body})`)
    })
  })

  describe('crawl', () => {
    const crawl = { include: '/docs/*', limit: 2 }

    test.each([
      {},
      { markdown: true },
      { screenshot: true },
      { pdf: true },
      { data: { title: { selector: 'h1' } } },
      { insights: { technologies: true, lighthouse: false } }
    ])('asks for every page in one crawl call next to %j', options => {
      const { JavaScript } = mqlCode(testUrl, { crawl, ...options })
      expect(JavaScript).toContain(
        `const { pages } = await microlink.crawl('${testUrl}', {`
      )
      expect(JavaScript).not.toContain('crawl: {')
      expect(JavaScript.match(/await /g)).toHaveLength(1)
    })

    test('passes its options, then the ones of each page', () => {
      expect(sdkCall(testUrl, { crawl, meta: false, markdown: true }))
        .toBe(`const { pages } = await microlink.crawl('${testUrl}', {
  include: "/docs/*",
  limit: 2,
  meta: false,
  data: {
    markdown: {
      attr: "markdown"
    }
  }
})`)
    })

    test('binds nothing with a webhook, which gets the pages', () => {
      const detach = { webhook: 'https://example.com/microlink' }
      expect(sdkCall(testUrl, { crawl, detach })).toMatch(
        /^await microlink\.crawl\(/
      )
    })

    test('a cursor stays on a metadata call, since the method pages by itself', () => {
      const code = sdkCall(testUrl, { crawl: { ...crawl, cursor: 'abc' } })
      expect(code).toContain('const data = await microlink.metadata(')
      expect(code).toContain('cursor: "abc"')
    })

    test('binds the pages when detach only says to wait', () => {
      expect(sdkCall(testUrl, { crawl, detach: true })).toMatch(
        /^const \{ pages \} = await microlink\.crawl\(/
      )
    })

    test.each([
      ['a crawl that is not an object', { crawl: true }],
      [
        'a cursor next to a screenshot',
        { crawl: { ...crawl, cursor: 'abc' }, screenshot: true }
      ]
    ])('keeps %s on one metadata call', (_, options) => {
      const code = sdkCall(testUrl, options)
      expect(code).toContain('const data = await microlink.metadata(')
      expect(code.match(/await /g)).toHaveLength(1)
    })

    test('needs an API key only with a webhook', () => {
      const webhook = 'https://example.com/microlink'
      const keyIn = options =>
        mqlCode(testUrl, { crawl, ...options }).cURL.includes('x-api-key')
      expect(keyIn({})).toBe(false)
      expect(keyIn({ detach: { webhook } })).toBe(true)
    })
  })

  describe('sitemap', () => {
    const javaScriptOf = options => mqlCode(testUrl, options).JavaScript
    const callOf = options =>
      javaScriptOf(options).slice(javaScriptOf(options).indexOf('const {'))

    test.each([[true], [{}]])('%j lists every page', sitemap => {
      expect(javaScriptOf({ sitemap })).toContain(
        `const { pages, total } = await microlink.sitemap('${testUrl}')`
      )
    })

    test('sends an empty object as the API default in every language', () => {
      expect(mqlCode(testUrl, { sitemap: {} }).cURL).toContain('sitemap=true')
    })

    test('passes its options and keeps the shared ones', () => {
      const options = {
        sitemap: {
          include: ['/docs/*', '/blog/*'],
          exclude: '/docs/api/*',
          subdomains: true,
          limit: 100
        },
        meta: false,
        force: true
      }
      expect(callOf(options)).toBe(
        `const { pages, total } = await microlink.sitemap('${testUrl}', {
  include: [
    "/docs/*",
    "/blog/*"
  ],
  exclude: "/docs/api/*",
  subdomains: true,
  limit: 100,
  force: true
})`
      )
    })

    test('a cursor stays on a metadata call, since the method pages by itself', () => {
      const code = javaScriptOf({ sitemap: { limit: 2, cursor: 'abc' } })
      expect(code).toContain('const data = await microlink.metadata(')
      expect(code).toContain('cursor: "abc"')
    })

    test.each([[true], [{ title: true }]])(
      'keeps meta %j, which is off by default next to sitemap',
      meta => {
        const code = javaScriptOf({ sitemap: true, meta })
        expect(code).toContain('const data = await microlink.metadata(')
        expect(code).toContain('meta: ')
        expect(code).toContain('sitemap: true')
      }
    )

    test.each(['screenshot', 'pdf', 'video', 'insights', 'brand', 'network'])(
      'stays on one metadata call next to %s',
      product => {
        const code = javaScriptOf({
          sitemap: true,
          meta: false,
          [product]: true
        })
        expect(code).toContain('const data = await microlink.metadata(')
        expect(code).toContain('sitemap: true')
      }
    )

    test('is a value for the function next to one', () => {
      const code = javaScriptOf({ sitemap: true, function: '() => 1' })
      expect(code).toContain('await microlink.function(')
      expect(code).toContain('sitemap: true')
    })

    test('runs without an API key', () => {
      for (const snippet of Object.values(
        mqlCode(testUrl, { sitemap: true })
      )) {
        expect(snippet).not.toContain('MICROLINK_API_KEY')
      }
    })
  })

  describe('network', () => {
    const network = 'https://github.com/api/*'

    test('calls the network method when the responses are all it asks for', () => {
      const { JavaScript } = mqlCode(testUrl, { network, meta: false })
      expect(JavaScript).toContain(
        `const responses = await microlink.network('${testUrl}', "${network}")`
      )
    })

    test('passes a list of patterns and keeps the other options', () => {
      const patterns = [network, 'https://docs.rs/crate/*']
      const { JavaScript } = mqlCode(testUrl, {
        network: patterns,
        meta: false,
        waitForSelector: 'main'
      })
      expect(JavaScript).toContain(
        `const responses = await microlink.network('${testUrl}', [\n  "${network}",\n  "https://docs.rs/crate/*"\n], {\n  waitForSelector: "main"\n})`
      )
    })

    test('reads the responses next to the metadata in one metadata call', () => {
      const { JavaScript } = mqlCode(testUrl, { network })
      expect(JavaScript).toContain('const data = await microlink.metadata(')
    })

    test.each([
      'screenshot',
      'pdf',
      'video',
      'audio',
      'insights',
      'iframe',
      'brand'
    ])('stays on one metadata call next to %s', flag => {
      const { JavaScript } = mqlCode(testUrl, {
        network,
        meta: false,
        [flag]: true
      })
      expect(JavaScript).toContain('const data = await microlink.metadata(')
      expect(JavaScript).toContain('meta: false')
    })

    test('binds the whole data next to a data rule', () => {
      const { JavaScript } = mqlCode(testUrl, {
        network,
        data: { title: { selector: 'h1' } }
      })
      expect(JavaScript).toContain('const data = await microlink.metadata(')
    })

    test('leaves the function call alone', () => {
      const { JavaScript } = mqlCode(testUrl, { network, function: '() => 1' })
      expect(JavaScript).toContain('microlink.function(')
    })
  })

  describe('brand', () => {
    test.each(['screenshot', 'pdf', 'video', 'audio', 'insights', 'iframe'])(
      'keeps brand with %s in one metadata call',
      flag => {
        const result = mqlCode(testUrl, { brand: true, [flag]: true })
        expect(result.JavaScript).toContain(
          `const data = await microlink.metadata('${testUrl}', {`
        )
        expect(result.JavaScript).toContain('brand: true')
        expect(result.JavaScript).toContain(`${flag}: true`)
      }
    )

    test('keeps the groups of a brand object', () => {
      const result = mqlCode(testUrl, {
        brand: { logo: true, layout: false },
        screenshot: true
      })
      expect(result.JavaScript).toContain('microlink.metadata(')
      expect(result.JavaScript).toContain('logo: true')
      expect(result.JavaScript).toContain('layout: false')
    })

    test('calls the brand method when the design is all it asks for', () => {
      expect(
        mqlCode(testUrl, { brand: true, meta: false }).JavaScript
      ).toContain(`const brand = await microlink.brand('${testUrl}')`)
    })

    test('passes the groups of a brand object to the brand method', () => {
      const { JavaScript } = mqlCode(testUrl, {
        brand: { layout: false },
        meta: false,
        colorScheme: 'dark'
      })
      expect(JavaScript).toContain(
        `const brand = await microlink.brand('${testUrl}', {\n  layout: false,\n  colorScheme: "dark"\n})`
      )
    })

    test('keeps one metadata call when sdkMethod asks for it', () => {
      const { JavaScript } = mqlCode(testUrl, {
        brand: true,
        meta: false,
        sdkMethod: 'metadata'
      })
      expect(JavaScript).toContain('microlink.metadata(')
    })

    test('reads the design next to the metadata in one metadata call', () => {
      const { JavaScript } = mqlCode(testUrl, { brand: true })
      expect(JavaScript).toContain('microlink.metadata(')
      expect(JavaScript).not.toContain('meta:')
    })

    test('leaves the screenshot call alone when brand is false', () => {
      const result = mqlCode(testUrl, { brand: false, screenshot: true })
      expect(result.JavaScript).toContain('microlink.screenshot(')
    })
  })

  describe('sdkMethod', () => {
    const options = { palette: true, video: true, audio: true, iframe: true }

    test('metadata keeps media flags as options of one metadata call', () => {
      const result = mqlCode(testUrl, { ...options, sdkMethod: 'metadata' })
      expect(result.JavaScript).toContain(
        `await microlink.metadata('${testUrl}', {`
      )
      expect(result.JavaScript).not.toMatch(/microlink\.(video|audio|embed)\(/)
      for (const flag of ['palette', 'video', 'audio', 'iframe']) {
        expect(result.JavaScript).toContain(`${flag}: true`)
      }
    })

    test('never reaches the query of the other languages', () => {
      const result = mqlCode(testUrl, { palette: true, sdkMethod: 'metadata' })
      expect(result.cURL).not.toContain('sdkMethod')
      expect(result.Python).not.toContain('sdkMethod')
      expect(result.JavaScript).not.toContain('sdkMethod')
    })

    test('forwards headers the way every other call does', () => {
      const result = mqlCode(testUrl, {
        video: true,
        headers: { userAgent: 'googlebot' },
        sdkMethod: 'metadata'
      })
      expect(result.JavaScript).toContain(
        '"x-api-header-user-agent": "googlebot"'
      )
      expect(result.JavaScript).not.toContain('userAgent')
    })

    test('without it, video still routes to the video method', () => {
      expect(mqlCode(testUrl, options).JavaScript).toContain('microlink.video(')
    })
  })
})
