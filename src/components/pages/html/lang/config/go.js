import React from 'react'

import { htmlLanding } from '../landing'

export default htmlLanding({
  lang: 'go',
  client: 'net/http',
  dependencies: 'Go 1.21+, standard library only',
  keywords:
    'go html api, golang html api, get html from url golang, render html api, scrape html golang, website to html go',
  quickstart: {
    builtWith: 'net/http and encoding/json from the Go standard library',
    firstCall:
      'A few lines with the standard library: no module to add, no Chromium download.',
    extract: {
      language: 'go',
      title: 'main.go',
      source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
)

func main() {
  params := url.Values{
    "url":            {"https://microlink.io"},
    "data.html.attr": {"html"},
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
      HTML string \`json:"html"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  fmt.Println(len(payload.Data.HTML)) // full rendered document
}`
    },
    scope: {
      language: 'go',
      title: 'selector.go',
      source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
)

func main() {
  params := url.Values{
    "url":               {"https://microlink.io/blog"},
    "data.html.attr":    {"html"},
    "data.html.selector": {"main"}, // only the <main> subtree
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
      HTML string \`json:"html"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }
  if payload.Data.HTML == "" {
    panic("the selector matched nothing")
  }

  // No nav, no footer, just the content you asked for
  fmt.Println(payload.Data.HTML)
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
    "url":             {"https://app.example.com"},
    "data.html.attr":  {"html"},
    "prerender":       {"true"}, // render JS in a real browser first
    "waitForSelector": {"h1"},   // capture only when the content exists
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
      HTML string \`json:"html"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  fmt.Println(payload.Data.HTML)
}`
    },
    embed: {
      language: 'go',
      title: 'raw.go',
      source: `package main

import (
  "fmt"
  "io"
  "net/http"
  "net/url"
)

func main() {
  params := url.Values{
    "url":            {"https://microlink.io"},
    "data.html.attr": {"html"},
    "embed":          {"html"}, // respond with text/html, no JSON
  }

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  html, err := io.ReadAll(res.Body) // ready to serve or store
  if err != nil {
    panic(err)
  }
  fmt.Println(string(html))
}`
    }
  },
  framework: {
    uses: 'A Gin handler, an Echo endpoint, or an archive worker',
    examples: [
      {
        id: 'gin',
        label: 'Gin',
        code: {
          language: 'go',
          title: 'main.go',
          source: `package main

import (
  "encoding/json"
  "net/http"
  "net/url"

  "github.com/gin-gonic/gin"
)

func main() {
  r := gin.Default()

  // GET /render?url=https://microlink.io
  r.GET("/render", func(c *gin.Context) {
    params := url.Values{
      "url":            {c.Query("url")},
      "data.html.attr": {"html"},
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

    var payload struct {
      Data struct {
        HTML string \`json:"html"\`
      } \`json:"data"\`
    }
    if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
      c.Status(http.StatusBadGateway)
      return
    }

    c.Data(http.StatusOK, "text/html; charset=utf-8", []byte(payload.Data.HTML))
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
  "encoding/json"
  "net/http"
  "net/url"

  "github.com/labstack/echo/v4"
)

func main() {
  e := echo.New()

  // GET /render?url=https://microlink.io
  e.GET("/render", func(c echo.Context) error {
    params := url.Values{
      "url":            {c.QueryParam("url")},
      "data.html.attr": {"html"},
    }

    res, err := http.Get("https://api.microlink.io?" + params.Encode())
    if err != nil {
      return echo.ErrBadGateway
    }
    defer res.Body.Close()
    if res.StatusCode != http.StatusOK {
      return echo.ErrBadGateway
    }

    var payload struct {
      Data struct {
        HTML string \`json:"html"\`
      } \`json:"data"\`
    }
    if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
      return echo.ErrBadGateway
    }

    return c.HTML(http.StatusOK, payload.Data.HTML)
  })

  e.Logger.Fatal(e.Start(":1323"))
}`
        }
      },
      {
        id: 'worker',
        label: 'Archiver',
        code: {
          language: 'go',
          title: 'archive.go',
          source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
  "os"
)

// Save a fully rendered copy of a page
func archive(target, path string) error {
  params := url.Values{
    "url":            {target},
    "data.html.attr": {"html"},
  }

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    return err
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    return fmt.Errorf("fetch %s: %s", target, res.Status)
  }

  var payload struct {
    Data struct {
      HTML string \`json:"html"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    return err
  }

  return os.WriteFile(path, []byte(payload.Data.HTML), 0o644)
}

func main() {
  if err := archive("https://microlink.io", "page.html"); err != nil {
    panic(err)
  }
}`
        }
      },
      {
        id: 'go',
        label: 'Plain Go',
        code: {
          language: 'go',
          title: 'html.go',
          source: `// go run html.go https://microlink.io
package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
  "os"
)

func main() {
  params := url.Values{
    "url":            {os.Args[1]},
    "data.html.attr": {"html"},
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
      HTML string \`json:"html"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  fmt.Println(payload.Data.HTML)
}`
        }
      }
    ]
  },
  comparison: {
    diy: 'Rolling your own means driving chromedp against your own Chromium fleet, writing per-site wait logic, and fighting antibot walls.'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a CLI to a render proxy',
    dependencies: {
      title: 'Standard Library Only',
      description:
        'net/http and encoding/json ship with Go, so the examples compile with zero external dependencies and no browser to manage.'
    },
    frameworks:
      'Drop it into Gin, Echo, or an archive worker as a handler in a few lines.'
  },
  faq: {
    install: {
      question: 'Do I need to install a module or a browser?',
      answer: (
        <>
          <div>
            No. The examples use net/http and encoding/json from the Go standard
            library, and rendering runs on Microlink: no chromedp, no Chromium
            binary in your image.
          </div>
        </>
      )
    }
  }
})
