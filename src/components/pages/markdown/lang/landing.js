import React from 'react'

import { Link } from 'components/elements/Link'
import { createAccent } from 'components/patterns/LangLandingPage/accent'
import { freeKeyQuestion } from 'components/patterns/LangLandingPage/free-key'
import { langLanding } from 'components/patterns/LangLandingPage/lang-landing'
import { findLanguage } from 'components/patterns/LangLandings/languages'

export const ACCENT = 'rgb(224, 0, 172)'

const DOCS_HREF = '/docs/guides/content-conversion/url-to-markdown'

const Accent = createAccent(ACCENT)

export const markdownLanding = ({
  lang,
  replaces,
  client,
  dependencies,
  keywords,
  quickstart,
  embed,
  framework,
  comparison,
  features,
  faq
}) => {
  const language = findLanguage(lang)
  const { label, packageNoun } = language

  return langLanding({
    language,
    path: '/markdown',
    apiName: 'URL to Markdown API',
    docsHref: DOCS_HREF,
    Accent,
    activity: 'converting',
    meta: {
      title: `${label} URL to Markdown API: Convert Any Website in Code`,
      description: `Convert any URL to clean markdown in ${label} with a single HTTP request. ${replaces.search} Built for LLM ingestion, RAG and agents. Free to start.`
    },
    article: {
      headline: `URL to Markdown API for ${label}`,
      description: `A developer guide to converting web pages to clean markdown programmatically in ${label} over the Microlink REST API: request, convert, framework integration, and LLM pipelines without running ${replaces.browser} or a readability pipeline.`,
      dependencies,
      keywords
    },
    howTo: {
      name: `How to convert a URL to markdown in ${label}`,
      description: `Convert any URL to clean markdown in ${label} with one HTTP request to the Microlink API in three steps.`,
      client,
      steps: [
        {
          name: 'Send the request',
          text: 'Make an HTTP GET to api.microlink.io with the url and markdown parameters.'
        },
        {
          name: 'Read the markdown',
          text: 'Decode the JSON response and read the markdown string from data.markdown.'
        },
        {
          name: 'Use the markdown',
          text: 'Feed it to your LLM, RAG index, or save it as a .md file.'
        }
      ]
    },
    hero: {
      title: (
        <>
          <Accent>{label}</Accent> URL to Markdown API
        </>
      ),
      subtitle: `The Markdown API for ${label} apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. ${replaces.hero}`,
      demoAlt: `${label} URL to markdown API example`
    },
    quickstart: {
      title: (
        <>
          Convert a URL to <Accent>markdown</Accent>
          {` in ${label}`}
        </>
      ),
      caption: `No ${packageNoun} and no browser. The Microlink REST API turns any URL into clean markdown with a single HTTP GET. Here it is with ${quickstart.builtWith}.`,
      steps: [
        {
          title: 'Convert any URL',
          description: `${quickstart.firstCall} Point it at a page and read the markdown string from the JSON response.`,
          code: quickstart.convert
        },
        {
          title: 'Scope the extraction',
          description:
            'Pass a CSS selector to keep just the article body and drop headers, footers, and sidebars: fewer tokens, better embeddings.',
          code: quickstart.scope
        },
        {
          title: 'Render JavaScript pages',
          description:
            'Client-side rendered content only exists after JavaScript runs. Prerender with a real browser and wait for the content, still one request.',
          code: quickstart.render
        },
        {
          title: 'Get markdown back directly',
          description: `Skip the JSON envelope entirely: embed=markdown returns the page as text/markdown, ready to ${embed.readyTo}.`,
          code: quickstart.embed
        }
      ]
    },
    framework: {
      target: 'framework',
      caption: `${framework.uses}: the same request becomes your own URL-to-markdown primitive for agents and RAG pipelines.`,
      examples: framework.examples
    },
    comparison: {
      title: (
        <>
          Skip the <Accent>readability pipeline</Accent> maintenance
        </>
      ),
      caption: `${comparison.diy} The API gives you clean markdown from any page without any of the moving parts.`,
      selfHosted: {
        heading: 'DIY extraction pipeline',
        points: [
          comparison.pipeline,
          'Every site breaks your selectors in its own special way',
          comparison.browser,
          comparison.memory,
          'You build the queueing, retries, caching and autoscaling',
          'Output quality drifts as sites change; you own the fixes'
        ]
      },
      microlink: [
        comparison.request,
        comparison.runsOn,
        'Real browser rendering built in with prerender=true',
        'CSS selector scoping keeps tokens focused on the content',
        'Cached responses from a global edge network',
        'Autoscaled fleet with a 99.9% uptime SLA on paid plans'
      ]
    },
    features: {
      runtime: label,
      caption: (
        <>
          {`A REST API that feels native in ${label}: ${features.summary}. Read the`}{' '}
          <Link href='/docs/guides/content-conversion/url-to-markdown'>
            URL to Markdown guide
          </Link>{' '}
          to go deeper.
        </>
      ),
      items: [
        {
          title: 'No Browser to Install',
          description: `${features.noBrowser} JavaScript rendering runs on Microlink’s side with prerender=true.`
        },
        features.dependencies,
        {
          title: 'LLM-Ready Output',
          description:
            'Clean markdown instead of HTML noise: about 80% fewer tokens, so agents spend context on meaning, not markup.'
        },
        {
          title: 'CSS Selector Scoping',
          description:
            'Extract the whole page or narrow to article, main, or any selector: precise content targeting for better embeddings.'
        },
        {
          title: 'JavaScript Rendering',
          description:
            'SPAs and client-rendered docs are rendered in a real browser first, with waitForSelector to catch late content.'
        },
        {
          title: 'Documents Too',
          description:
            'Point it at a PDF or an office file (docx, xlsx, pptx) and the content is converted to markdown the same way.'
        },
        { title: 'Framework Friendly', description: features.frameworks },
        {
          title: 'text/markdown Responses',
          description: `embed=markdown returns the page as text/markdown. ${embed.send} it straight into a file, a queue, or a prompt.`
        }
      ]
    },
    tool: {
      caption: `Paste a URL and see the exact markdown output before you write a line of ${label}.`,
      cta: {
        label: 'Open the Website to Markdown tool',
        href: '/tools/url-to-markdown'
      }
    },
    faq: {
      title: `${label} URL to Markdown FAQ`,
      caption: `Everything ${label} developers ask before integrating the Microlink URL to Markdown API.`,
      questions: [
        {
          question: faq.browser,
          answer: (
            <>
              <div>
                No. JavaScript rendering runs on Microlink’s managed browser
                fleet. Pass <code>prerender=true</code>
                {` and the page is rendered before conversion. Your ${label} process stays browser-free.`}
              </div>
            </>
          )
        },
        faq.install,
        {
          question: 'How do I convert only the article body?',
          answer: (
            <>
              <div>
                Pass a CSS selector with <code>markdown.selector=article</code>{' '}
                and the extraction is scoped to that element: headers, footers,
                and sidebars are dropped before conversion, which keeps token
                counts down.
              </div>
              <div>
                See the{' '}
                <Link href='/docs/guides/content-conversion/url-to-markdown'>
                  URL to Markdown guide
                </Link>{' '}
                for scoping strategies.
              </div>
            </>
          )
        },
        faq.hosting,
        freeKeyQuestion('converting'),
        {
          question: 'Can I get the response as markdown instead of JSON?',
          answer: (
            <>
              <div>
                Yes. Add <code>embed=markdown</code> and the API responds with{' '}
                <code>text/markdown</code>
                {` directly, handy for ${embed.handyFor} without parsing an envelope.`}
              </div>
            </>
          )
        }
      ]
    },
    cta: {
      nextStep: 'Send your first request and ship markdown in minutes.',
      docs: { label: 'Read the API docs', href: DOCS_HREF }
    }
  })
}
