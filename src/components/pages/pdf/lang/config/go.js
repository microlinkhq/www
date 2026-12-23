import React from 'react'

import { Link } from 'components/elements/Link'

import { authenticationAnswer } from '../authentication-answer'
import { Accent, pdfLanding } from '../landing'

const HELPER_SOURCE = `package main

import (
    "context"
    "encoding/json"
    "errors"
    "fmt"
    "net/http"
    "net/url"
    "time"
)

var client = &http.Client{Timeout: 120 * time.Second}

func pdfURL(ctx context.Context, target string) (string, error) {
    endpoint, err := url.Parse("https://api.microlink.io")
    if err != nil {
        return "", err
    }

    query := endpoint.Query()
    query.Set("url", target)
    query.Set("pdf", "true")
    query.Set("meta", "false")
    endpoint.RawQuery = query.Encode()

    req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint.String(), nil)
    if err != nil {
        return "", err
    }

    res, err := client.Do(req)
    if err != nil {
        return "", err
    }
    defer res.Body.Close()

    var payload struct {
        Message string \`json:"message"\`
        Data    struct {
            PDF struct {
                URL string \`json:"url"\`
            } \`json:"pdf"\`
        } \`json:"data"\`
    }

    if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
        return "", fmt.Errorf("microlink: %s: %w", res.Status, err)
    }

    if res.StatusCode != http.StatusOK {
        return "", fmt.Errorf("microlink: %s: %s", res.Status, payload.Message)
    }

    if payload.Data.PDF.URL == "" {
        return "", errors.New("microlink: no pdf url in response")
    }

    return payload.Data.PDF.URL, nil
}

func main() {
    link, err := pdfURL(context.Background(), "https://example.com")
    if err != nil {
        panic(err)
    }

    fmt.Println(link)
}`

export default pdfLanding({
  lang: 'go',
  meta: {
    title: 'Golang HTML to PDF API without chromedp',
    description:
      'Convert any public URL to a pixel-perfect PDF in Go with one HTTP request. No chromedp, no Chrome binary to install. Works with net/http, Gin, Echo and Chi.'
  },
  article: {
    description:
      'A developer guide to converting web pages to PDF programmatically in Go over the Microlink REST API: request, convert, framework integration, and serverless deployment without shipping a Chrome binary.',
    dependencies: 'Go 1.21+, standard library only',
    keywords:
      'golang html to pdf api, url to pdf go, convert webpage to pdf golang, chromedp alternative, generate pdf from html go, net/http pdf'
  },
  howTo: {
    description:
      'Convert any public URL into a PDF document in Go with one HTTP request to the Microlink API in three steps.',
    client: 'net/http',
    steps: [
      {
        name: 'Send the request',
        text: 'Make an HTTP GET to api.microlink.io with the url and pdf parameters.'
      },
      {
        name: 'Read the PDF URL',
        text: 'Decode the JSON response and read the hosted document from data.pdf.url.'
      },
      {
        name: 'Use the PDF URL',
        text: 'Serve the hosted document to your users or stream it to disk.'
      }
    ]
  },
  replaces:
    'No chromedp, no Chrome binary in your image, no servers to maintain.',
  quickstart: {
    caption:
      'No SDK and no browser binaries. The Microlink REST API turns any public URL into a hosted PDF with a single HTTP GET. Everything below is standard library, built on net/http, net/url and encoding/json.',
    steps: [
      {
        title: 'Start a module',
        description:
          'Nothing to go get. The API is plain HTTP, so the standard library is the only dependency.',
        code: { language: 'bash', source: 'go mod init example.com/pdf' }
      },
      {
        title: 'Convert any public URL',
        description:
          'Point it at a page, ask for a PDF, and decode the hosted document URL from the JSON response. A shared http.Client carries the timeout and the context cancels the wait with the caller. This helper is reused everywhere below.',
        code: {
          language: 'go',
          title: 'main.go',
          source: HELPER_SOURCE
        }
      },
      {
        title: 'Customize the document',
        description:
          'Paper format, margins, orientation, and print CSS are all query params. Swap them in for the query block inside pdfURL. Nested options use dot notation, so pdf.format maps to the format field.',
        code: {
          language: 'go',
          title: 'options.go',
          source: `func setOptions(query url.Values, target string) {
    query.Set("url", target)
    query.Set("pdf.format", "A4")        // A0-A6 | Letter | Legal | Tabloid
    query.Set("pdf.margin", "0.35cm")    // cm, mm, in or px
    query.Set("pdf.landscape", "false")  // portrait (default) | landscape
    query.Set("pdf.scale", "1")          // zoom the rendering, 0.1 to 2
    query.Set("mediaType", "print")      // print CSS stylesheets | screen (default)
    query.Set("meta", "false")
}`
        }
      },
      {
        title: 'Stream it to disk',
        description:
          'The response is a hosted PDF URL on a global CDN. Copy it into a file with a second request that reuses the same client and context, or hand the URL straight to your template.',
        code: {
          language: 'go',
          title: 'save.go',
          source: `func savePDF(ctx context.Context, target string) error {
    link, err := pdfURL(ctx, target)
    if err != nil {
        return err
    }

    req, err := http.NewRequestWithContext(ctx, http.MethodGet, link, nil)
    if err != nil {
        return err
    }

    res, err := client.Do(req)
    if err != nil {
        return err
    }
    defer res.Body.Close()

    if res.StatusCode != http.StatusOK {
        return fmt.Errorf("download %s: %s", link, res.Status)
    }

    file, err := os.Create("document.pdf")
    if err != nil {
        return err
    }
    defer file.Close()

    _, err = io.Copy(file, res.Body)
    return err
}`
        }
      }
    ]
  },
  framework: {
    target: 'router',
    caption:
      'A handler, a route, or a standalone binary: the same request becomes ' +
      'your own PDF endpoint, perfect for invoice downloads, nightly reports, ' +
      'and export views in net/http, Gin, Echo or Chi.',
    examples: [
      {
        id: 'nethttp',
        label: 'net/http',
        code: {
          language: 'go',
          title: 'main.go',
          source: `package main

import (
    "log"
    "net/http"
)

// GET /pdf?url=https://example.com
func main() {
    http.HandleFunc("/pdf", func(w http.ResponseWriter, r *http.Request) {
        link, err := pdfURL(r.Context(), r.URL.Query().Get("url"))
        if err != nil {
            http.Error(w, err.Error(), http.StatusBadGateway)
            return
        }

        http.Redirect(w, r, link, http.StatusFound)
    })

    log.Fatal(http.ListenAndServe(":3000", nil))
}`
        }
      },
      {
        id: 'gin',
        label: 'Gin',
        code: {
          language: 'go',
          title: 'main.go',
          source: `package main

import (
    "net/http"

    "github.com/gin-gonic/gin"
)

// GET /pdf?url=https://example.com
func main() {
    router := gin.Default()

    router.GET("/pdf", func(c *gin.Context) {
        link, err := pdfURL(c.Request.Context(), c.Query("url"))
        if err != nil {
            c.String(http.StatusBadGateway, err.Error())
            return
        }

        c.Redirect(http.StatusFound, link)
    })

    router.Run(":3000")
}`
        }
      },
      {
        id: 'echo',
        label: 'Echo',
        code: {
          language: 'go',
          title: 'main.go',
          source: `package main

import (
    "net/http"

    "github.com/labstack/echo/v4"
)

// GET /pdf?url=https://example.com
func main() {
    e := echo.New()

    e.GET("/pdf", func(c echo.Context) error {
        link, err := pdfURL(c.Request().Context(), c.QueryParam("url"))
        if err != nil {
            return err
        }

        return c.Redirect(http.StatusFound, link)
    })

    e.Logger.Fatal(e.Start(":3000"))
}`
        }
      },
      {
        id: 'chi',
        label: 'Chi',
        code: {
          language: 'go',
          title: 'main.go',
          source: `package main

import (
    "log"
    "net/http"

    "github.com/go-chi/chi/v5"
)

// GET /pdf?url=https://example.com
func main() {
    router := chi.NewRouter()

    router.Get("/pdf", func(w http.ResponseWriter, r *http.Request) {
        link, err := pdfURL(r.Context(), r.URL.Query().Get("url"))
        if err != nil {
            http.Error(w, err.Error(), http.StatusBadGateway)
            return
        }

        http.Redirect(w, r, link, http.StatusFound)
    })

    log.Fatal(http.ListenAndServe(":3000", router))
}`
        }
      }
    ],
    footnote: {
      text: 'Every tab reuses the quickstart helper:',
      code: 'func pdfURL(ctx context.Context, target string) (string, error)'
    }
  },
  comparison: {
    title: (
      <>
        Ship a binary, not a <Accent>browser</Accent>
      </>
    ),
    caption:
      'Rendering a web page to PDF from Go means driving headless Chrome yourself, shelling out to a binary, or drawing the document by hand. The API gives you a real browser rendering engine without any of the infrastructure.',
    selfHosted: {
      heading: 'Self-hosted PDF tooling',
      points: [
        'chromedp and rod need a Chrome install on every host that runs them',
        'wkhtmltopdf wrappers shell out to a binary archived upstream',
        'gofpdf and maroto draw documents from primitives, never from a URL',
        'Each browser eats hundreds of MB of RAM; workers crash under load',
        'You build the pooling, queueing, retries and autoscaling',
        'Fonts, emoji, and modern CSS break differently on every host'
      ]
    },
    request: 'One HTTP request: net/http and encoding/json, nothing to go get',
    runsOn: 'Runs anywhere: serverless, containers, a cron job, your laptop',
    paperSizes: 'A0-A6, Letter, Legal & Tabloid (set as plain query params)',
    printStyles:
      'Print stylesheets, custom CSS & DOM interaction, no extra deps'
  },
  features: {
    caption: (
      <>
        A REST API that feels native in Go: one HTTP call, JSON back, and at
        home in any runtime from a Chi service to an AWS Lambda. Read the{' '}
        <Link href='/docs/guides/pdf'>PDF guide</Link> to go deeper.
      </>
    ),
    items: [
      {
        title: 'No Binaries to Install',
        description:
          'Skip chromedp and the Chrome install it expects. There is no rendering engine to download, patch, or keep in sync across hosts.'
      },
      {
        title: 'Standard Library Only',
        description:
          'net/http builds the request, net/url builds the query, encoding/json reads the response. No module to add to go.mod.'
      },
      {
        title: 'Router Friendly',
        description:
          'Drop it into net/http, Gin, Echo, or Chi as a handler in a few lines. The same request works in every router.'
      },
      {
        title: 'Small Container Images',
        description:
          'No browser layer to bundle. A scratch or distroless image stays a static binary, which keeps cold starts on Lambda and Cloud Run short.'
      },
      {
        title: 'Real Browser Rendering',
        description:
          'Pages render in Headless Chrome, so JavaScript-driven dashboards and charts come out right, the blind spot of PDF builders that never run scripts.'
      },
      {
        title: 'Zero Infrastructure',
        description:
          'No Chrome to pin to a driver version and no browser pool inside your service. Your binary stays a plain HTTP client.'
      },
      {
        title: 'Custom Paper & Layout',
        description:
          'Every layout option is a query param: pdf.format, pdf.margin, pdf.landscape, pdf.scale, and pdf.pageRanges.'
      },
      {
        title: 'Screen & Print Media',
        description:
          'Set mediaType to print in the same query to apply print stylesheets, or keep the default screen layout.'
      }
    ]
  },
  faq: {
    questions: [
      {
        question: 'Do I need chromedp or a Chrome binary?',
        answer: (
          <>
            <div>
              No. It is a plain HTTP request to the Microlink API. There is no
              Chrome to install next to your binary and no driver to pin. The
              Headless Chrome fleet runs on Microlink&apos;s side.
            </div>
            <div>
              That keeps your container image a static binary, so a scratch or
              distroless base still works.
            </div>
          </>
        )
      },
      {
        question: 'Do I need a third-party HTTP client?',
        answer: (
          <>
            <div>
              No. <code>net/http</code> sends the request, <code>net/url</code>{' '}
              builds the query string, and <code>encoding/json</code> decodes
              the response. It is all standard library.
            </div>
            <div>
              Clients like <code>resty</code> work the same way if you already
              use one; the request is an ordinary <code>GET</code> either way.
            </div>
          </>
        )
      },
      {
        question: 'Is it safe to call from many goroutines?',
        answer: (
          <>
            <div>
              Yes. Each conversion is an independent stateless request, and an{' '}
              <code>http.Client</code> is safe for concurrent use by multiple
              goroutines, so one shared client serves your whole worker pool.
            </div>
            <div>
              Concurrency is bounded by your plan rather than your hardware.
              Check the{' '}
              <Link href='/docs/api/basics/rate-limit'>rate limit</Link> docs
              before fanning out widely.
            </div>
          </>
        )
      },
      {
        question: 'Does it work with Gin, Echo, and Chi?',
        answer: (
          <>
            <div>
              Yes. Because it is just an HTTP call, it drops into any handler in
              a few lines. See the tabs above for net/http, Gin, Echo, and Chi,
              or the <Link href='/docs/guides/pdf'>PDF guide</Link>.
            </div>
          </>
        )
      },
      {
        question: 'How do I authenticate from Go?',
        answer: authenticationAnswer({
          wrapper: 'helper',
          sendCall: 'client.Do(req)',
          headerLine: 'req.Header.Set("x-api-key", key)'
        })
      },
      {
        question: 'How do I set a timeout?',
        answer: (
          <>
            <div>
              Both at once, the way the helper above does it: the shared{' '}
              <code>http.Client</code> carries a <code>Timeout</code> that caps
              every call, and <code>http.NewRequestWithContext</code> lets a
              cancelled inbound request abort the one it started.
            </div>
            <div>
              Rendering happens on Microlink&apos;s side, so your service only
              ever waits on the network.
            </div>
          </>
        )
      }
    ]
  },
  cta: {
    nextStep: 'Paste the helper into a handler and ship a PDF today.',
    docs: {
      label: 'Read the API docs',
      href: '/docs/api/getting-started/overview'
    }
  }
})
