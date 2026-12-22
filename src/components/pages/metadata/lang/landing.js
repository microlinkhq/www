import React from 'react'

import { Link } from 'components/elements/Link'
import { createAccent } from 'components/patterns/LangLandingPage/accent'
import { freeKeyQuestion } from 'components/patterns/LangLandingPage/free-key'
import { langLanding } from 'components/patterns/LangLandingPage/lang-landing'
import { findLanguage } from 'components/patterns/LangLandings/languages'

export const ACCENT = '#3e55ff'

const DOCS_HREF = '/docs/api/getting-started/overview'

const Accent = createAccent(ACCENT)

export const metadataLanding = ({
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
    path: '/metadata',
    apiName: 'Metadata API',
    docsHref: DOCS_HREF,
    Accent,
    activity: 'extracting',
    meta: {
      title: `${label} Metadata API: Extract Metadata from Any URL`,
      description: `Extract title, description, image and logo from any URL in ${label} with a single HTTP request. No HTML parsing, no headless browser. Open Graph, Twitter Cards and JSON-LD merged. Free to start.`
    },
    article: {
      headline: `Website Metadata API for ${label}`,
      description: `A developer guide to extracting website metadata programmatically in ${label} over the Microlink REST API: request, extract, framework integration, and link previews without parsing HTML or running a headless browser.`,
      dependencies,
      keywords
    },
    howTo: {
      name: `How to extract website metadata in ${label}`,
      description: `Extract title, description, image and logo from any URL in ${label} with one HTTP request to the Microlink API in three steps.`,
      client,
      steps: [
        {
          name: 'Send the request',
          text: 'Make an HTTP GET to api.microlink.io with the url parameter.'
        },
        {
          name: 'Read the metadata',
          text: 'Decode the JSON response and read title, description, image and logo from data.'
        },
        {
          name: 'Use the metadata',
          text: 'Render a link preview, enrich a record, or store the fields.'
        }
      ]
    },
    hero: {
      title: (
        <>
          <Accent>{label}</Accent> Metadata API
        </>
      ),
      subtitle: `The metadata API for ${label} apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.`,
      demoAlt: `${label} website metadata API example`
    },
    quickstart: {
      title: (
        <>
          Extract <Accent>metadata</Accent>
          {` in ${label}`}
        </>
      ),
      caption: `No ${packageNoun} and no parser. The Microlink REST API turns any URL into normalized metadata with a single HTTP GET. Here it is with ${quickstart.builtWith}.`,
      steps: [
        {
          title: 'Extract any URL',
          description: `${quickstart.firstCall} Point it at a page and read the metadata from the JSON response.`,
          code: quickstart.extract
        },
        {
          title: 'Pick the fields you need',
          description:
            'Title, description, publisher, author, date, lang, image and logo all come back in one call. Build exactly the object your product needs.',
          code: quickstart.fields
        },
        {
          title: 'Render JavaScript pages',
          description:
            'Tags injected by client-side JavaScript only exist after the page renders. Prerender with a real browser and wait for them, still one request.',
          code: quickstart.render
        },
        {
          title: 'Build a link preview',
          description:
            'Image and logo come back as absolute URLs to the original files. Drop them straight into an img tag and you have a link preview.',
          code: quickstart.linkPreview
        }
      ]
    },
    framework: {
      target: 'framework',
      caption: `${framework.uses}: the same request becomes your own metadata endpoint for ${framework.purpose}.`,
      examples: framework.examples
    },
    comparison: {
      title: (
        <>
          Skip the <Accent>tag-parsing</Accent> maintenance
        </>
      ),
      caption: `${comparison.diy} The API gives you normalized metadata from any page without any of the moving parts.`,
      selfHosted: {
        heading: 'DIY tag parsing',
        points: [
          'Fetch the HTML and parse og, twitter and meta tags yourself',
          'Merge JSON-LD, oEmbed and microdata by hand: every site differs',
          'Resolve relative image and logo URLs against redirects yourself',
          'JavaScript-injected tags need a headless browser: a 300 MB binary',
          'Each browser eats hundreds of MB of RAM per worker',
          'You build the caching, retries and autoscaling'
        ]
      },
      microlink: [
        comparison.request,
        'Open Graph, Twitter Cards, JSON-LD and oEmbed merged for you',
        'Image and logo as absolute URLs, relative paths resolved',
        'JavaScript-injected tags captured with prerender=true',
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
          title: 'No HTML Parsing',
          description:
            'No tag soup, no regex, no DOM library to install. One HTTP GET returns a normalized JSON object.'
        },
        features.dependencies,
        {
          title: 'Every Source Merged',
          description:
            'Open Graph, Twitter Cards, JSON-LD, oEmbed, microdata and plain HTML tags are merged into a single normalized response.'
        },
        {
          title: 'Absolute Asset URLs',
          description:
            'Image and logo come back as absolute URLs to the original files, with relative paths already resolved.'
        },
        {
          title: 'JavaScript Rendering',
          description:
            'Tags injected by client-side JavaScript are captured too, with prerender=true and waitForSelector.'
        },
        {
          title: 'Link Preview Ready',
          description:
            'Title, description, image, logo and publisher are exactly the fields a link preview card needs. One call, one card.'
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
      caption: `Paste a URL and see the exact metadata response before you write a line of ${label}.`,
      cta: {
        label: 'Open the sharing debugger',
        href: '/tools/sharing-debugger'
      }
    },
    faq: {
      title: `${label} Metadata API FAQ`,
      caption: `Everything ${label} developers ask before integrating the Microlink metadata API.`,
      questions: [
        {
          question: 'Which metadata sources are covered?',
          answer: (
            <>
              <div>
                Open Graph, Twitter Cards, JSON-LD, oEmbed, microdata, RDFa and
                plain HTML tags, all merged and normalized into a single JSON
                response, so you never parse tag soup yourself.
              </div>
            </>
          )
        },
        faq.install,
        {
          question: 'What about tags rendered by JavaScript?',
          answer: (
            <>
              <div>
                Pass <code>prerender=true</code> and the page is rendered in a
                real browser before extraction, so tags injected by React, Vue
                or any client-side framework are captured too. Combine it with{' '}
                <code>waitForSelector</code> to wait for specific content.
              </div>
            </>
          )
        },
        {
          question: 'Are image and logo URLs ready to use?',
          answer: (
            <>
              <div>
                Yes. They come back as absolute URLs with relative paths already
                resolved, so you can put them straight in an <code>img</code>
                {
                  ' tag or store them as-is. They point to the original files, wherever the page hosts them.'
                }
              </div>
            </>
          )
        },
        freeKeyQuestion('extracting'),
        {
          question: 'How fresh is the metadata?',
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
      nextStep: 'Send your first request and ship metadata in minutes.',
      docs: { label: 'Read the API docs', href: DOCS_HREF }
    }
  })
}
