import React from 'react'
import { SECTION_VERTICAL_SPACING, borders, colors, theme } from 'theme'
import { Link } from 'components/elements/Link'
import LineBreak from 'components/elements/LineBreak'
import Faq from 'components/patterns/Faq/Faq'
import { CDN_EDGES } from 'helpers/cdn-edges'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { LOWEST_RATE_USD, TOP_PLAN } from 'helpers/pro-plans'
import { ENTRY_PDF_OFFER, OFFICE_FIDELITY } from './alternative'
import { PDF_APIS_COMPARISON_HREF } from './price-per-document'

let questions

export const getFaqQuestions = () => {
  if (questions) return questions
  questions = [
    {
      question: 'What is a URL to PDF API?',
      answer: (
        <>
          <div>
            A URL to PDF API is a web service that opens a web page in a real
            browser and returns it as a PDF document in response to one HTTP
            request. An HTML to PDF API does the same job, and some also accept
            raw HTML.
          </div>
          <div>
            Microlink takes the URL of the page:{' '}
            <i>https://api.microlink.io?url=https://example.com&amp;pdf=true</i>
            . The JSON response includes the PDF URL. Add{' '}
            <Link href='/docs/guides/pdf/embedding'>embed=pdf.url</Link> to get
            the document itself.
          </div>
        </>
      )
    },
    {
      question: 'Do I need to manage my own Headless Chrome instances?',
      answer: (
        <>
          <div>
            No. Microlink acts as a fully managed, "backendless"{' '}
            <Link href='/blog/what-is-a-headless-browser'>browser service</Link>
            . We maintain the underlying Chromium infrastructure, manage the
            instance pool, and handle{' '}
            <Link href='/blog/edge-cdn'>edge caching</Link>.
          </div>
          <div>
            You simply make a REST API call and receive a structured JSON
            payload or a{' '}
            <Link href='/docs/guides/pdf/embedding'>PDF document directly</Link>
            . It is a simple way to convert any public URL to PDF without
            maintaining <Link href='https://pptr.dev/'>Puppeteer</Link> or{' '}
            <Link href='https://playwright.dev/'>Playwright</Link> on your own
            servers.
          </div>
        </>
      )
    },
    {
      question: 'Is there a free URL to PDF API?',
      answer: (
        <>
          <div>
            Yes. A free API key gives you {FREE_PLAN_REQUESTS_PER_DAY}
            &nbsp;requests per day with the{' '}
            <Link href='/docs/api/parameters/pdf'>
              document generation parameters
            </Link>
            , including{' '}
            <Link href='/docs/guides/pdf/page-size-and-layout'>
              custom paper sizes
            </Link>
            ,{' '}
            <Link href='/docs/api/parameters/pdf/margin'>margin controls</Link>,
            and{' '}
            <Link href='/docs/guides/pdf/page-preparation'>CSS injection</Link>.
          </div>
          <div>
            No credit card is required: sign up for a free API key and start
            developing. Try it instantly in the{' '}
            <Link href='/tools/website-to-pdf'>PDF playground</Link> or point
            your code at the endpoint and begin converting.
          </div>
        </>
      )
    },
    {
      question: 'How much does each PDF cost?',
      answer: (
        <>
          <div>
            Every PDF is one request, whatever it weighs. {ENTRY_PDF_OFFER.name}{' '}
            is {ENTRY_PDF_OFFER.offer} a month, ${ENTRY_PDF_OFFER.perThousand}{' '}
            per 1,000 PDFs. <Link href='/pricing'>Bigger plans</Link> bring that
            down to {LOWEST_RATE_USD} per 1,000 on {TOP_PLAN.name}, with no
            per-minute rate limit on paid plans.
          </div>
          <div>
            A very long document can fail to render within the request timeout.
            Microlink then answers with an EPDFTOOLARGE error, and a smaller
            pdf.scale or a shorter page can fix it.
          </div>
          <div>
            See how that compares with other providers in our{' '}
            <Link href={PDF_APIS_COMPARISON_HREF}>
              HTML to PDF API comparison
            </Link>
            .
          </div>
        </>
      )
    },
    {
      question: 'Can I convert Word, Excel and PowerPoint files to PDF?',
      answer: (
        <>
          <div>
            Yes. Pass the URL of a .docx, .xlsx or .pptx file with the same{' '}
            <Link href='/docs/api/parameters/pdf'>pdf parameter</Link> and
            Microlink returns the document as a PDF, one request each.{' '}
            {OFFICE_FIDELITY}
          </div>
        </>
      )
    },
    {
      question: 'What paper sizes and formats are supported?',
      answer: (
        <>
          <div>
            Our URL to PDF API supports all standard{' '}
            <Link href='/docs/guides/pdf/page-size-and-layout'>
              paper formats
            </Link>
            : A0 through A6, Letter, Legal, and Tabloid. You can switch between
            portrait and landscape orientation with a single parameter.
          </div>
          <div>
            Fine-tune{' '}
            <Link href='/docs/api/parameters/pdf/margin'>margins</Link> in cm,
            mm, or px, set custom{' '}
            <Link href='/docs/api/parameters/pdf/scale'>scaling</Link>, and
            extract specific{' '}
            <Link href='/docs/api/parameters/pdf/pageRanges'>page ranges</Link>{' '}
            for precise document output.
          </div>
        </>
      )
    },
    {
      question: 'When should I choose Microlink to turn a URL into a PDF?',
      answer: (
        <>
          <div>
            Choose Microlink when your page has a URL on the public internet and
            you don’t want to run a browser yourself. Microlink loads the page,
            runs its JavaScript, and can{' '}
            <Link href='/docs/api/parameters/waitForSelector'>
              wait for an element
            </Link>{' '}
            before printing. You can set the{' '}
            <Link href='/docs/guides/pdf/page-size-and-layout'>
              page size, margins, and orientation
            </Link>
            .
          </div>
          <div>
            If the page needs a login, use an API key and{' '}
            <Link href='/docs/guides/pdf/private-pages'>
              forward your session cookie or token
            </Link>{' '}
            from your server.
          </div>
          <div>
            Choose a tool that accepts HTML when your document has no URL.
            Microlink needs a URL and doesn’t accept raw HTML.
          </div>
          <div>
            Choose self-hosted software for pages on a private network.
            Microlink{' '}
            <Link href='/docs/api/basics/error-codes#eforbiddenurl'>
              rejects private IP addresses
            </Link>
            . Choose a browser automation tool to complete steps across several
            pages before printing. Choose software that exports PDF/A when you
            need that format. Microlink doesn’t create PDF/A files.
          </div>
        </>
      )
    },
    {
      question:
        'Can I interact with the DOM or run scripts before generating the PDF?',
      answer: (
        <>
          <div>
            Yes. Run your own JavaScript in the page with the{' '}
            <Link href='/docs/api/parameters/scripts'>scripts parameter</Link>,
            or use native parameters for{' '}
            <Link href='/docs/guides/pdf/page-preparation'>
              page preparation
            </Link>{' '}
            to scroll, click, wait for selectors, and inject custom CSS before
            PDF generation.
          </div>
          <div>
            Microlink is built to handle complex, dynamic SPA rendering and
            produce accurate PDF documents from any public URL.
          </div>
        </>
      )
    },
    {
      question: 'What is your uptime SLA and expected latency?',
      answer: (
        <>
          <div>
            We guarantee <Link href='/enterprise'>enterprise-grade</Link>{' '}
            reliability with a 99.9% uptime SLA on paid plans. Every request
            runs in its own browser context, so pages never share cookies or
            storage. Check real-time availability on the{' '}
            <Link href='/status'>status page</Link>. Need to generate PDFs from{' '}
            <Link href='/docs/guides/pdf/private-pages'>
              authenticated pages
            </Link>
            ? We support that too.
          </div>
          <div>
            For latency: PDFs are distributed via Cloudflare's {CDN_EDGES} edge
            locations, meaning{' '}
            <Link href='/docs/guides/pdf/caching-and-performance'>
              cached responses
            </Link>{' '}
            are delivered in milliseconds. Our optimized Chromium pool handles
            cold starts efficiently for consistent performance. See our{' '}
            <Link href='/docs/guides/pdf/troubleshooting'>
              troubleshooting guide
            </Link>{' '}
            for common questions.
          </div>
        </>
      )
    },
    {
      question: 'What output options are available?',
      answer: (
        <>
          <div>
            You can generate PDFs in any{' '}
            <Link href='/docs/api/parameters/pdf/format'>paper format</Link>{' '}
            with configurable{' '}
            <Link href='/docs/api/parameters/pdf/margin'>margins</Link>,{' '}
            <Link href='/docs/api/parameters/pdf/landscape'>orientation</Link>,
            and <Link href='/docs/api/parameters/pdf/scale'>scaling</Link>. Page
            ranges let you extract exactly the content you need.
          </div>
          <div>
            You can request a direct PDF binary via the{' '}
            <Link href='/docs/api/parameters/embed'>embed parameter</Link>, or a
            JSON payload that includes the PDF URL alongside{' '}
            <Link href='/metadata'>metadata</Link> and performance timings. Need
            screenshots too? Our API also supports{' '}
            <Link href='/screenshot'>screenshot capture</Link>.
          </div>
        </>
      )
    },
    {
      question:
        'How quickly can I integrate this HTML to PDF service into my stack?',
      answer: (
        <>
          <div>
            In minutes. Visit our{' '}
            <Link href='/docs/guides/pdf'>documentation</Link> for interactive
            playground examples, the official{' '}
            <Link href='/integrations/sdk'>SDK</Link> (Node.js, browsers, Deno),
            and copy-paste code snippets for any language.
          </div>
          <div>
            Need architectural advice or have custom requirements? Check our{' '}
            <Link href='/enterprise'>enterprise offering</Link> or contact our
            engineering team at{' '}
            <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link>.
          </div>
        </>
      )
    }
  ]
  return questions
}

export const ProductInformation = () => (
  <Faq
    title='Product Information'
    caption={
      <>
        Everything you need to know about <LineBreak /> Microlink HTML to PDF
        API.
      </>
    }
    css={theme({
      py: SECTION_VERTICAL_SPACING,
      bg: 'pinky',
      borderTop: `${borders[1]} ${colors.pinkest}`,
      borderBottom: `${borders[1]} ${colors.pinkest}`
    })}
    questions={getFaqQuestions()}
  />
)
