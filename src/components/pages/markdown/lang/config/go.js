import React from 'react'

import { markdownLanding } from '../landing'

export default markdownLanding({
  lang: 'go',
  replaces: {
    browser: 'a headless browser',
    search: 'No headless browser, no readability pipeline to maintain.',
    hero: 'No headless browser, no readability pipeline, no servers to maintain.'
  },
  client: 'net/http',
  dependencies: 'Go 1.21+, standard library only',
  keywords:
    'go url to markdown, url to markdown api, html to markdown golang, llm ingestion go, rag pipeline web data, convert webpage to markdown golang',
  quickstart: {
    builtWith: 'net/http from the Go standard library',
    firstCall: 'A few lines with the standard library: no module to add.',
    convert: {
      language: 'go',
      title: 'convert.go',
      source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
)

func main() {
  params := url.Values{
    "url":      {"https://example.com"},
    "markdown": {"true"},
    "meta":     {"false"}, // skip metadata for a faster response
  }

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  var payload struct {
    Data struct {
      Markdown string \`json:"markdown"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  fmt.Println(payload.Data.Markdown)
}`
    },
    scope: {
      language: 'go',
      title: 'scoped.go',
      source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
)

func main() {
  params := url.Values{
    "url":               {"https://example.com/blog/post"},
    "markdown":          {"true"},
    "markdown.selector": {"article"}, // keep just the article body
    "meta":              {"false"},
  }

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  var payload struct {
    Data struct {
      Markdown string \`json:"markdown"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }
  if payload.Data.Markdown == "" {
    panic("the selector matched nothing")
  }

  fmt.Println(payload.Data.Markdown)
}`
    },
    render: {
      language: 'go',
      title: 'spa.go',
      source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
)

func main() {
  params := url.Values{
    "url":               {"https://app.example.com/docs"},
    "markdown":          {"true"},
    "markdown.selector": {"main"},
    "prerender":         {"true"},    // render JS in a real browser first
    "waitForSelector":   {"main h1"}, // wait until the content exists
    "meta":              {"false"},
  }

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  var payload struct {
    Data struct {
      Markdown string \`json:"markdown"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }
  if payload.Data.Markdown == "" {
    panic("the selector matched nothing")
  }

  fmt.Println(payload.Data.Markdown)
}`
    },
    embed: {
      language: 'go',
      title: 'embed.go',
      source: `package main

import (
  "io"
  "net/http"
  "net/url"
  "os"
)

func main() {
  params := url.Values{
    "url":      {"https://example.com"},
    "markdown": {"true"},
    "meta":     {"false"},
    "embed":    {"markdown"}, // respond with text/markdown
  }

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  markdown, err := io.ReadAll(res.Body)
  if err != nil {
    panic(err)
  }

  if err := os.WriteFile("page.md", markdown, 0o644); err != nil {
    panic(err)
  }
}`
    }
  },
  embed: {
    readyTo: 'write into a file or a queue',
    send: 'Pipe',
    handyFor: 'piping into files, queues, or prompts'
  },
  framework: {
    uses: 'A Gin handler, an Echo route, or a queue worker',
    examples: [
      {
        id: 'gin',
        label: 'Gin',
        code: {
          language: 'go',
          title: 'main.go',
          source: `package main

import (
  "io"
  "net/http"
  "net/url"

  "github.com/gin-gonic/gin"
)

func main() {
  r := gin.Default()

  // GET /markdown?url=https://example.com
  r.GET("/markdown", func(c *gin.Context) {
    params := url.Values{
      "url":      {c.Query("url")},
      "markdown": {"true"},
      "meta":     {"false"},
      "embed":    {"markdown"},
    }

    res, err := http.Get("https://api.microlink.io?" + params.Encode())
    if err != nil {
      c.Status(http.StatusBadGateway)
      return
    }
    defer res.Body.Close()
    if res.StatusCode != http.StatusOK {
      c.Status(http.StatusBadGateway)
      return
    }

    markdown, err := io.ReadAll(res.Body)
    if err != nil {
      c.Status(http.StatusBadGateway)
      return
    }

    c.Data(http.StatusOK, "text/markdown; charset=utf-8", markdown)
  })

  r.Run()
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
  "io"
  "net/http"
  "net/url"

  "github.com/labstack/echo/v4"
)

func main() {
  e := echo.New()

  // GET /markdown?url=https://example.com
  e.GET("/markdown", func(c echo.Context) error {
    params := url.Values{
      "url":      {c.QueryParam("url")},
      "markdown": {"true"},
      "meta":     {"false"},
      "embed":    {"markdown"},
    }

    res, err := http.Get("https://api.microlink.io?" + params.Encode())
    if err != nil {
      return echo.ErrBadGateway
    }
    defer res.Body.Close()
    if res.StatusCode != http.StatusOK {
      return echo.ErrBadGateway
    }

    markdown, err := io.ReadAll(res.Body)
    if err != nil {
      return echo.ErrBadGateway
    }

    return c.Blob(http.StatusOK, "text/markdown; charset=utf-8", markdown)
  })

  e.Logger.Fatal(e.Start(":1323"))
}`
        }
      },
      {
        id: 'worker',
        label: 'Worker',
        code: {
          language: 'go',
          title: 'worker.go',
          source: `package main

import (
  "encoding/json"
  "log"
  "net/http"
  "net/url"
  "os"
)

// Converts a batch of URLs to markdown files
func main() {
  targets := []string{"https://example.com", "https://microlink.io"}

  for _, target := range targets {
    params := url.Values{
      "url":               {target},
      "markdown":          {"true"},
      "markdown.selector": {"article"},
      "meta":              {"false"},
    }

    res, err := http.Get("https://api.microlink.io?" + params.Encode())
    if err != nil {
      log.Printf("fetch %s: %v", target, err)
      continue
    }
    if res.StatusCode != http.StatusOK {
      log.Printf("fetch %s: %s", target, res.Status)
      res.Body.Close()
      continue
    }

    var payload struct {
      Data struct {
        Markdown string \`json:"markdown"\`
      } \`json:"data"\`
    }
    err = json.NewDecoder(res.Body).Decode(&payload)
    res.Body.Close()
    if err != nil {
      log.Printf("decode %s: %v", target, err)
      continue
    }

    if payload.Data.Markdown == "" {
      log.Printf("no markdown for %s", target)
      continue
    }

    name := url.QueryEscape(target) + ".md"
    if err := os.WriteFile(name, []byte(payload.Data.Markdown), 0o644); err != nil {
      log.Printf("write %s: %v", name, err)
    }
  }
}`
        }
      },
      {
        id: 'go',
        label: 'Plain Go',
        code: {
          language: 'go',
          title: 'markdown.go',
          source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
  "os"
)

// go run markdown.go https://example.com
func main() {
  params := url.Values{
    "url":      {os.Args[1]},
    "markdown": {"true"},
    "meta":     {"false"},
  }

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  var payload struct {
    Data struct {
      Markdown string \`json:"markdown"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  fmt.Println(payload.Data.Markdown)
}`
        }
      }
    ]
  },
  comparison: {
    diy: 'Rolling your own means fetching HTML, running a readability extractor like go-readability, converting to markdown, and adding chromedp when a page needs JavaScript.',
    pipeline:
      'Fetch HTML, then chain go-readability + an HTML-to-md converter yourself',
    browser: 'JavaScript-rendered pages need chromedp, a 300 MB browser',
    memory: 'Each browser eats hundreds of MB of RAM per worker',
    request:
      'One HTTP request: net/http from the standard library, no module to add',
    runsOn:
      'Runs anywhere: a single static binary, serverless, containers, your laptop'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a CLI tool to a worker fleet',
    noBrowser: 'No headless browser to install or keep patched.',
    dependencies: {
      title: 'Standard Library Only',
      description:
        'net/http and encoding/json ship with Go, so the examples compile with zero external modules.'
    },
    frameworks:
      'Drop it into Gin, Echo, or a queue worker as a handler in a few lines.'
  },
  faq: {
    browser: 'Do I need a headless browser?',
    install: {
      question: 'Do I need to install a module?',
      answer: (
        <>
          <div>
            No. The examples use net/http and encoding/json from the Go standard
            library, so they compile with zero external dependencies.
          </div>
        </>
      )
    },
    hosting: {
      question: 'Does it work in a single static binary?',
      answer: (
        <>
          <div>
            Yes. Because there is no browser binary or CGO dependency to ship,
            your Go service stays a single static binary, and the rendering
            fleet runs on Microlink’s side.
          </div>
        </>
      )
    }
  }
})
