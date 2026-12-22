import React from 'react'
import { colors } from 'theme'

import { Link } from 'components/elements/Link'
import { createAccent } from 'components/patterns/LangLandingPage/accent'
import { freeKeyQuestion } from 'components/patterns/LangLandingPage/free-key'
import { langLanding } from 'components/patterns/LangLandingPage/lang-landing'
import { findLanguage } from 'components/patterns/LangLandings/languages'

export const ACCENT = colors.violet7

const DOCS_HREF = '/docs/api/getting-started/overview'

const Accent = createAccent(ACCENT)

export const htmlLanding = ({
  lang,
  client,
  dependencies,
  keywords,
  quickstart,
  framework,
  comparison,
  features,
  faq
}) => {
  const language = findLanguage(lang)
  const { label, packageNoun } = language

  return langLanding({
    language,
    path: '/html',
    apiName: 'HTML API',
    docsHref: DOCS_HREF,
    Accent,
    activity: 'extracting',
    meta: {
      title: `${label} HTML API: Get Rendered HTML from Any URL`,
      description: `Get the fully rendered HTML of any URL in ${label} with a single HTTP request: real browser rendering, selector scoping, no headless browser to run. Free to start.`
    },
    article: {
      headline: `HTML Extraction API for ${label}`,
      description: `A developer guide to getting the rendered HTML of any URL programmatically in ${label} over the Microlink REST API: request, selector scoping, JavaScript rendering, and framework integration without running a headless browser.`,
      dependencies,
      keywords
    },
    howTo: {
      name: `How to get the rendered HTML of any URL in ${label}`,
      description: `Get the fully rendered HTML of any URL in ${label} with one HTTP request to the Microlink API in three steps.`,
      client,
      steps: [
        {
          name: 'Send the request',
          text: 'Make an HTTP GET to api.microlink.io with the url and data.html.attr=html parameters.'
        },
        {
          name: 'Read the HTML',
          text: 'Decode the JSON response and read the rendered markup from data.html.'
        },
        {
          name: 'Use the HTML',
          text: 'Archive the page, serve it, or feed it to your parser of choice.'
        }
      ]
    },
    hero: {
      title: (
        <>
          <Accent>{label}</Accent> HTML API
        </>
      ),
      subtitle: `The rendered HTML API for ${label} apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.`,
      demoAlt: `${label} HTML API example`
    },
    quickstart: {
      title: (
        <>
          Get <Accent>HTML</Accent>
          {` in ${label}`}
        </>
      ),
      caption: `No ${packageNoun} and no browser. The Microlink REST API renders any URL and returns the HTML with a single HTTP GET. Here it is with ${quickstart.builtWith}.`,
      steps: [
        {
          title: 'Extract any URL',
          description: `${quickstart.firstCall} Point it at a page and read the rendered HTML from the JSON response.`,
          code: quickstart.extract
        },
        {
          title: 'Scope to a selector',
          description:
            'Return the whole document or only the subtree you need: smaller responses, less parsing and lower token cost downstream.',
          code: quickstart.scope
        },
        {
          title: 'Render JavaScript pages',
          description:
            'Client-rendered apps only produce their markup after JavaScript runs. Prerender in a real browser and wait for it, still one request.',
          code: quickstart.render
        },
        {
          title: 'Serve the raw HTML',
          description:
            'Ask for embed=html and the API answers with text/html directly. Proxy it straight to a browser or write it to a file.',
          code: quickstart.embed
        }
      ]
    },
    framework: {
      target: 'framework',
      caption: `${framework.uses}: the same request becomes your own rendering endpoint.`,
      examples: framework.examples
    },
    comparison: {
      title: (
        <>
          Skip the <Accent>browser-farm</Accent> ops
        </>
      ),
      caption: `${comparison.diy} The API returns the rendered HTML of any page without any of the moving parts.`,
      selfHosted: {
        heading: 'DIY rendering stack',
        points: [
          'Run and patch your own headless Chromium fleet',
          'Write per-site wait logic for JavaScript-rendered pages',
          'Fight antibot walls and CAPTCHAs with your own proxy pool',
          'Each browser eats hundreds of MB of RAM per worker',
          'You build the caching, retries and autoscaling',
          'Every Chromium upgrade breaks a selector somewhere'
        ]
      },
      microlink: [
        'One HTTP request, no rendering infrastructure to run',
        'Fully rendered HTML from managed Chromium, JS included',
        'Selector scoping to return only the subtree you need',
        'Antibot and CAPTCHA resolution handled for you',
        'Cached responses from a global edge network',
        'Autoscaled fleet with a 99.9% uptime SLA on paid plans'
      ]
    },
    features: {
      runtime: label,
      caption: (
        <>
          {`A REST API that feels native in ${label}: ${features.summary}. Read the`}{' '}
          <Link href={DOCS_HREF}>API overview</Link> to go deeper.
        </>
      ),
      items: [
        {
          title: 'Real Browser Rendering',
          description:
            'Pages that need JavaScript run in managed Chromium, so client-rendered apps return complete markup instead of an empty shell.'
        },
        features.dependencies,
        {
          title: 'Selector Scoping',
          description:
            'Return the full document or a single subtree with a selector: smaller payloads and less parsing downstream.'
        },
        {
          title: 'JSON or Raw HTML',
          description:
            'Read data.html from the JSON response, or ask for embed=html and get the document back as text/html, no JSON involved.'
        },
        {
          title: 'Readiness You Control',
          description:
            'waitUntil and waitForSelector let you block on network idle or on a specific element before the HTML is captured.'
        },
        {
          title: 'One Call, Many Formats',
          description:
            'Request HTML together with markdown, text, metadata, screenshots or PDFs and pay for a single render instead of several.'
        },
        { title: 'Framework Friendly', description: features.frameworks },
        {
          title: 'Zero Infrastructure',
          description:
            'Managed Headless Chrome, autoscaled and load-balanced. No browser pool, no servers, no patching to maintain.'
        }
      ]
    },
    tool: {
      caption: `Paste a URL and see the rendered output before you write a line of ${label}.`,
      cta: { label: 'Open the live demo', href: '/html' }
    },
    faq: {
      title: `${label} HTML API FAQ`,
      caption: `Everything ${label} developers ask before integrating the Microlink HTML API.`,
      questions: [
        {
          question: 'Do I get the source HTML or the rendered DOM?',
          answer: (
            <>
              <div>
                Pages that need JavaScript run in a real Chromium instance, so
                data.html is the rendered DOM, JavaScript executed and lazy
                content loaded. Set prerender=true to force it. Control the
                capture point with waitUntil and waitForSelector.
              </div>
            </>
          )
        },
        faq.install,
        {
          question: 'How do I control when the HTML is captured?',
          answer: (
            <>
              <div>
                Use <code>waitUntil</code> to block on network idle or a fixed
                delay, and <code>waitForSelector</code> to hold the capture
                until a specific element exists, so the HTML comes back exactly
                when your page is ready, still in one request.
              </div>
            </>
          )
        },
        {
          question: 'Can I get only part of the page?',
          answer: (
            <>
              <div>
                Yes. Add a <code>selector</code> to the extraction rule and only
                that subtree comes back, ideal for articles, product cards or
                pricing tables, with smaller payloads and less parsing
                downstream.
              </div>
            </>
          )
        },
        freeKeyQuestion('extracting'),
        {
          question: 'How fresh is the HTML?',
          answer: (
            <>
              <div>
                Responses are cached at the edge with a sane default TTL, and
                you control freshness per request. See the{' '}
                <Link href='/docs/api/getting-started/overview'>
                  API overview
                </Link>{' '}
                for cache parameters.
              </div>
            </>
          )
        }
      ]
    },
    cta: {
      nextStep: 'Send your first request and get HTML back in minutes.',
      docs: { label: 'Read the API docs', href: DOCS_HREF }
    }
  })
}
