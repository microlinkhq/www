import React from 'react'

import { Link } from 'components/elements/Link'
import { freeKeyQuestion } from 'components/patterns/LangLandingPage/free-key'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PAID_REQUEST_TIMEOUT_SPAN,
  MAX_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'

import { screenshotLanding } from '../landing'

const RESPONSE_TYPE = `type response struct {
    Data struct {
        Screenshot struct {
            URL string \`json:"url"\`
        } \`json:"screenshot"\`
    } \`json:"data"\`
}`

const CLIENT = `var client = &http.Client{Timeout: 120 * time.Second} // above the API budget: ${FREE_PLAN_REQUEST_TIMEOUT_SECONDS}s free, up to ${MAX_PLAN_REQUEST_TIMEOUT_SECONDS}s paid`

const SCREENSHOT_URL_FUNC = `func screenshotURL(target string) (string, error) {
    query := url.Values{
        "url":        {target},
        "screenshot": {"true"},
        "meta":       {"false"},
    }

    res, err := client.Get("https://api.microlink.io?" + query.Encode())
    if err != nil {
        return "", err
    }
    defer res.Body.Close()

    if res.StatusCode != http.StatusOK {
        return "", fmt.Errorf("microlink: unexpected status %d", res.StatusCode)
    }

    var body response
    if err := json.NewDecoder(res.Body).Decode(&body); err != nil {
        return "", err
    }

    if body.Data.Screenshot.URL == "" {
        return "", fmt.Errorf("microlink: no screenshot for %s", target)
    }

    return body.Data.Screenshot.URL, nil
}`

export default screenshotLanding({
  lang: 'go',
  meta: {
    title: 'Golang Screenshot API: Capture Any Website',
    description:
      'Golang screenshot API: capture any URL with one HTTP request. No chromedp, no Chrome binary. Works with net/http, Gin, Echo and Fiber. Free to start.'
  },
  article: {
    description:
      'A developer guide to capturing website screenshots programmatically in Go over the Microlink REST API: request, capture, framework integration, and serverless deployment without running chromedp or Headless Chrome.',
    dependencies: 'Go 1.21+, standard library only',
    keywords:
      'go screenshot api, golang screenshot api, take screenshot go, website screenshot golang, chromedp alternative, capture url go, net/http screenshot'
  },
  howTo: {
    description:
      'Capture a screenshot of any URL in Go with one HTTP request to the Microlink API in three steps.',
    client: 'net/http',
    steps: [
      {
        name: 'Send the request',
        text: 'Make an HTTP GET to api.microlink.io with the url and screenshot parameters.'
      },
      {
        name: 'Read the screenshot URL',
        text: 'Decode the JSON response and read the hosted image from data.screenshot.url.'
      },
      {
        name: 'Use the image URL',
        text: 'Serve the hosted screenshot to your users or write it to disk.'
      }
    ]
  },
  replaces:
    'No chromedp, no Chrome binary next to your binary, no servers to maintain.',
  quickstart: {
    caption:
      'No SDK and no chromedp. The Microlink REST API turns any URL into a hosted screenshot with a single HTTP GET. Everything below is standard library: net/http, net/url and encoding/json.',
    steps: [
      {
        title: 'Start a module',
        description:
          'There is nothing to go get. net/http sends the request, encoding/json reads it back, and the dependency list stays empty.',
        code: { language: 'bash', source: 'go mod init example.com/screenshot' }
      },
      {
        title: 'Capture any URL',
        description:
          'Point it at a page, ask for a screenshot, and decode the hosted image URL out of the JSON response.',
        code: {
          language: 'go',
          title: 'capture.go',
          source: `package main

import (
    "encoding/json"
    "fmt"
    "net/http"
    "net/url"
    "time"
)

${RESPONSE_TYPE}

${CLIENT}

func main() {
    query := url.Values{
        "url":        {"https://example.com"},
        "screenshot": {"true"},
        "meta":       {"false"}, // skip metadata extraction for a faster response
    }

    res, err := client.Get("https://api.microlink.io?" + query.Encode())
    if err != nil {
        panic(err)
    }
    defer res.Body.Close()

    if res.StatusCode != http.StatusOK {
        panic(fmt.Errorf("microlink: unexpected status %d", res.StatusCode))
    }

    var body response
    if err := json.NewDecoder(res.Body).Decode(&body); err != nil {
        panic(err)
    }

    fmt.Println(body.Data.Screenshot.URL)
}`
        }
      },
      {
        title: 'Customize the capture',
        description:
          'Output format, full-page captures, device emulation, and ad blocking. Every Headless Chrome option is just a query field, with dot notation for the nested ones.',
        code: {
          language: 'go',
          title: 'options.go',
          source: `query := url.Values{
    "url":                 {"https://example.com"},
    "screenshot.type":     {"jpeg"},          // png (default) | jpeg
    "screenshot.fullPage": {"true"},          // capture the entire scrollable page
    "device":              {"iPhone 15 Pro"}, // emulate any device
    "adblock":             {"true"},          // strip ads & cookie banners (default)
    "meta":                {"false"},
}

res, err := client.Get("https://api.microlink.io?" + query.Encode())`
        }
      },
      {
        title: 'Write it to disk',
        description:
          'The response is a hosted image URL on a global CDN. Stream it into a file with a second request, or just hand the URL to the browser.',
        code: {
          language: 'go',
          title: 'save.go',
          source: `package main

import (
    "encoding/json"
    "fmt"
    "io"
    "net/http"
    "net/url"
    "os"
    "time"
)

${RESPONSE_TYPE}

${CLIENT}

func main() {
    query := url.Values{
        "url":        {"https://example.com"},
        "screenshot": {"true"},
    }

    res, err := client.Get("https://api.microlink.io?" + query.Encode())
    if err != nil {
        panic(err)
    }
    defer res.Body.Close()

    if res.StatusCode != http.StatusOK {
        panic(fmt.Errorf("microlink: unexpected status %d", res.StatusCode))
    }

    var body response
    if err := json.NewDecoder(res.Body).Decode(&body); err != nil {
        panic(err)
    }

    image, err := client.Get(body.Data.Screenshot.URL)
    if err != nil {
        panic(err)
    }
    defer image.Body.Close()

    if image.StatusCode != http.StatusOK {
        panic(fmt.Errorf("download: unexpected status %d", image.StatusCode))
    }

    file, err := os.Create("screenshot.png")
    if err != nil {
        panic(err)
    }
    defer file.Close()

    if _, err := io.Copy(file, image.Body); err != nil {
        panic(err)
    }
}`
        }
      }
    ]
  },
  framework: {
    target: 'router',
    caption:
      'A handler, a route, or a standalone binary: the same request becomes your own screenshot endpoint, perfect for dynamic Open Graph images on any runtime.',
    examples: [
      {
        id: 'go',
        label: 'Go',
        code: {
          language: 'go',
          title: 'main.go',
          source: `package main

import (
    "encoding/json"
    "fmt"
    "net/http"
    "net/url"
    "time"
)

${RESPONSE_TYPE}

${CLIENT}

${SCREENSHOT_URL_FUNC}

func main() {
    // GET /screenshot?url=https://example.com
    http.HandleFunc("/screenshot", func(w http.ResponseWriter, r *http.Request) {
        image, err := screenshotURL(r.URL.Query().Get("url"))
        if err != nil {
            http.Error(w, err.Error(), http.StatusBadGateway)
            return
        }
        http.Redirect(w, r, image, http.StatusFound)
    })

    http.ListenAndServe(":3000", nil)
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
    "encoding/json"
    "fmt"
    "net/http"
    "net/url"
    "time"

    "github.com/gin-gonic/gin"
)

${RESPONSE_TYPE}

${CLIENT}

${SCREENSHOT_URL_FUNC}

func main() {
    router := gin.Default()

    // GET /screenshot?url=https://example.com
    router.GET("/screenshot", func(c *gin.Context) {
        image, err := screenshotURL(c.Query("url"))
        if err != nil {
            c.AbortWithError(http.StatusBadGateway, err)
            return
        }
        c.Redirect(http.StatusFound, image)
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
    "encoding/json"
    "fmt"
    "net/http"
    "net/url"
    "time"

    "github.com/labstack/echo/v4"
)

${RESPONSE_TYPE}

${CLIENT}

${SCREENSHOT_URL_FUNC}

func main() {
    e := echo.New()

    // GET /screenshot?url=https://example.com
    e.GET("/screenshot", func(c echo.Context) error {
        image, err := screenshotURL(c.QueryParam("url"))
        if err != nil {
            return err
        }
        return c.Redirect(http.StatusFound, image)
    })

    e.Logger.Fatal(e.Start(":3000"))
}`
        }
      },
      {
        id: 'fiber',
        label: 'Fiber',
        code: {
          language: 'go',
          title: 'main.go',
          source: `package main

import (
    "encoding/json"
    "fmt"
    "net/http"
    "net/url"
    "time"

    "github.com/gofiber/fiber/v2"
)

${RESPONSE_TYPE}

${CLIENT}

${SCREENSHOT_URL_FUNC}

func main() {
    app := fiber.New()

    // GET /screenshot?url=https://example.com
    app.Get("/screenshot", func(c *fiber.Ctx) error {
        image, err := screenshotURL(c.Query("url"))
        if err != nil {
            return err
        }
        return c.Redirect(image, fiber.StatusFound)
    })

    app.Listen(":3000")
}`
        }
      }
    ]
  },
  comparison: {
    tool: 'chromedp',
    caption:
      'Driving Headless Chrome from Go means shipping a browser next to a statically linked binary, keeping it pinned to a Chrome release, and owning the pool. The API gives you the same control without any of the infrastructure.',
    selfHosted: [
      'Install Chrome or Chromium on every host that runs your binary',
      'Ship headless Chrome (~300 MB) beside a Go binary built for scratch',
      'Each browser eats hundreds of MB of RAM; workers crash under load',
      'Launching Chrome adds seconds of cold-start latency',
      'You build the pooling, queueing, retries and autoscaling',
      'Write your own cookie-banner & ad dismissal scripts'
    ],
    request: 'One HTTP request: net/http and encoding/json, nothing to go get',
    runsOn: 'Runs anywhere: scratch containers, Cloud Run, Lambda, your laptop'
  },
  features: {
    caption: (
      <>
        A REST API that feels native in Go: one HTTP call, JSON back, and at
        home in anything from a Gin service to a Cloud Run container. Read the{' '}
        <Link href='/docs/guides/screenshot'>screenshot guide</Link> to go
        deeper.
      </>
    ),
    items: [
      {
        title: 'No Browser to Install',
        description:
          'Skip chromedp and go-rod entirely. There is no Chromium to download, pin, or keep in sync with Chrome releases.'
      },
      {
        title: 'Standard Library Only',
        description:
          'net/http sends the request, net/url builds the query, encoding/json decodes the response. Your go.mod stays empty.'
      },
      {
        title: 'Router Friendly',
        description:
          'Drop it into net/http, Gin, Echo, or Fiber as a handler in a few lines. The same request works everywhere.'
      },
      {
        title: 'Scratch Images & Serverless',
        description:
          'No browser to bundle, so a static binary in a scratch or distroless image still works. Deploy to Cloud Run, AWS Lambda, or Fly.'
      },
      {
        title: 'Goroutine Friendly',
        description:
          'Fan out captures across goroutines. Parallelism is bounded by your plan quota and its concurrency, not by a browser pool you have to build.'
      },
      {
        title: 'Simple JSON Response',
        description:
          'A single request returns JSON with the hosted image URL. No contexts to cancel, no explicit waits, no browser lifecycle.'
      },
      {
        title: 'Zero Infrastructure',
        description:
          'Managed Headless Chrome, autoscaled and load-balanced. No browser pool, no servers, no patching to maintain.'
      },
      {
        title: 'Built-in Adblock',
        description:
          'Captures arrive clean: GDPR cookie banners, newsletter popups, and injected ads are removed before the shot.'
      }
    ]
  },
  faq: {
    questions: [
      {
        question: 'Do I need chromedp or a headless browser?',
        answer: (
          <>
            <div>
              No. It is a plain HTTP request to the Microlink API. There is no
              Chromium binary to install next to your service and no DevTools
              protocol to speak. The Headless Chrome fleet runs on Microlink's
              side.
            </div>
            <div>
              That is what makes it deploy cleanly to scratch and distroless
              images, where shipping a browser alongside a static Go binary is
              painful.
            </div>
          </>
        )
      },
      {
        question: 'Which HTTP client should I use?',
        answer: (
          <>
            <div>
              The standard library. <code>net/http</code> sends the{' '}
              <code>GET</code>, <code>net/url</code> encodes the query, and{' '}
              <code>encoding/json</code> decodes the response. No third-party
              client required.
            </div>
            <div>
              Give your <code>http.Client</code> a timeout above the API budget:{' '}
              <Link href='/docs/api/parameters/timeout'>
                {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds on free
              </Link>
              , {PAID_REQUEST_TIMEOUT_SPAN} seconds on paid plans, by plan.
            </div>
          </>
        )
      },
      {
        question: 'Does it work with Gin, Echo, and Fiber?',
        answer: (
          <>
            <div>
              Yes. Because it is just an HTTP call, it drops into any handler in
              a few lines. See the tabs above for net/http, Gin, Echo, and
              Fiber, or the{' '}
              <Link href='/docs/guides/screenshot'>screenshot guide</Link>.
            </div>
          </>
        )
      },
      {
        question: 'Can I fan out requests across goroutines?',
        answer: (
          <>
            <div>
              Yes. There is no browser pool to size, so a{' '}
              <code>sync.WaitGroup</code> over a batch of URLs is fine. Just
              keep the fan-out within your plan quota and its concurrency.
            </div>
            <div>
              The exact limits are on the{' '}
              <Link href='/docs/api/basics/rate-limit'>rate limit</Link> page.
            </div>
          </>
        )
      },
      {
        question: 'Does it run on Cloud Run, Lambda, or a scratch image?',
        answer: (
          <>
            <div>
              Yes. Because there is no Chrome binary to bundle, a static Go
              binary in a scratch or distroless image works as-is on Cloud Run,
              AWS Lambda, or any container.
            </div>
            <div>
              See the{' '}
              <Link href='/docs/api/getting-started/overview'>
                API overview
              </Link>{' '}
              for request details.
            </div>
          </>
        )
      },
      freeKeyQuestion('capturing'),
      {
        question: 'How fast is it and how does it scale?',
        answer: (
          <>
            <div>
              Cached captures return sub-second from a global edge network, and
              the browser fleet autoscales behind a 99.9% uptime SLA on paid
              plans, so a traffic spike does not mean provisioning more workers.
            </div>
            <div>
              Compare the numbers on the{' '}
              <Link href='/benchmarks/screenshot-api'>
                screenshot API benchmarks
              </Link>
              .
            </div>
          </>
        )
      }
    ]
  },
  cta: {
    nextStep: 'Send your first request and ship a screenshot in minutes.',
    docs: {
      label: 'Read the API docs',
      href: '/docs/api/getting-started/overview'
    }
  }
})
