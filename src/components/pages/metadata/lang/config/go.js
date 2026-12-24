import React from 'react'

import { metadataLanding } from '../landing'

export default metadataLanding({
  lang: 'go',
  client: 'net/http',
  dependencies: 'Go 1.21+, standard library only',
  keywords:
    'go metadata api, website metadata api, url metadata golang, open graph parser go, link preview api, url preview golang',
  quickstart: {
    builtWith: 'net/http from the Go standard library',
    firstCall: 'A few lines with the standard library, no module to add.',
    extract: {
      language: 'go',
      title: 'extract.go',
      source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
)

type Metadata struct {
  Title       string \`json:"title"\`
  Description string \`json:"description"\`
  Image       *Asset \`json:"image"\`
  Logo        *Asset \`json:"logo"\`
}

type Asset struct {
  URL string \`json:"url"\`
}

func main() {
  params := url.Values{"url": {"https://microlink.io"}}

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  var payload struct {
    Data Metadata \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  fmt.Println(payload.Data.Title)
  fmt.Println(payload.Data.Description)
}`
    },
    fields: {
      language: 'go',
      title: 'fields.go',
      source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
)

type Metadata struct {
  Title       string  \`json:"title"\`
  Description string  \`json:"description"\`
  Publisher   string  \`json:"publisher"\`
  Author      *string \`json:"author"\`
  Date        *string \`json:"date"\`
  Lang        string  \`json:"lang"\`
  Image       *Asset  \`json:"image"\`
  Logo        *Asset  \`json:"logo"\`
}

type Asset struct {
  URL string \`json:"url"\`
}

func main() {
  params := url.Values{"url": {"https://microlink.io"}}

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  var payload struct {
    Data Metadata \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  fmt.Printf("%+v\\n", payload.Data)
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
    "prerender":       {"true"}, // render JS in a real browser first
    "waitForSelector": {"h1"},   // wait until the content exists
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
      Title string \`json:"title"\`
    } \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  fmt.Println(payload.Data.Title)
}`
    },
    linkPreview: {
      language: 'go',
      title: 'link_preview.go',
      source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
)

type Metadata struct {
  URL         string \`json:"url"\`
  Title       string \`json:"title"\`
  Description string \`json:"description"\`
  Image       *Asset \`json:"image"\`
  Logo        *Asset \`json:"logo"\`
}

type Asset struct {
  URL string \`json:"url"\`
}

func main() {
  params := url.Values{"url": {"https://microlink.io"}}

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  var payload struct {
    Data Metadata \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  data := payload.Data
  image := ""
  if data.Image != nil {
    image = data.Image.URL
  } else if data.Logo != nil {
    image = data.Logo.URL
  }

  fmt.Printf(\`<a href="%s" class="card">
  <img src="%s" alt="" />
  <strong>%s</strong>
  <p>%s</p>
</a>\`, data.URL, image, data.Title, data.Description)
}`
    }
  },
  framework: {
    uses: 'A Gin handler, an Echo route, or an enrichment worker',
    purpose: 'link previews and data pipelines',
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

  // GET /preview?url=https://microlink.io
  r.GET("/preview", func(c *gin.Context) {
    params := url.Values{"url": {c.Query("url")}}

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
      Data map[string]any \`json:"data"\`
    }
    if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
      c.Status(http.StatusBadGateway)
      return
    }

    c.JSON(http.StatusOK, payload.Data)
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

  // GET /preview?url=https://microlink.io
  e.GET("/preview", func(c echo.Context) error {
    params := url.Values{"url": {c.QueryParam("url")}}

    res, err := http.Get("https://api.microlink.io?" + params.Encode())
    if err != nil {
      return echo.ErrBadGateway
    }
    defer res.Body.Close()
    if res.StatusCode != http.StatusOK {
      return echo.ErrBadGateway
    }

    var payload struct {
      Data map[string]any \`json:"data"\`
    }
    if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
      return echo.ErrBadGateway
    }

    return c.JSON(http.StatusOK, payload.Data)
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
)

// Enrichs a list of company URLs with metadata
func main() {
  targets := []string{"https://microlink.io", "https://vercel.com"}

  for _, target := range targets {
    params := url.Values{"url": {target}}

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
        Title string \`json:"title"\`
        Logo  *struct {
          URL string \`json:"url"\`
        } \`json:"logo"\`
      } \`json:"data"\`
    }
    err = json.NewDecoder(res.Body).Decode(&payload)
    res.Body.Close()
    if err != nil {
      log.Printf("decode %s: %v", target, err)
      continue
    }

    log.Printf("%s → %s", target, payload.Data.Title)
  }
}`
        }
      },
      {
        id: 'go',
        label: 'Plain Go',
        code: {
          language: 'go',
          title: 'metadata.go',
          source: `package main

import (
  "encoding/json"
  "fmt"
  "net/http"
  "net/url"
  "os"
)

// go run metadata.go https://microlink.io
func main() {
  params := url.Values{"url": {os.Args[1]}}

  res, err := http.Get("https://api.microlink.io?" + params.Encode())
  if err != nil {
    panic(err)
  }
  defer res.Body.Close()
  if res.StatusCode != http.StatusOK {
    panic(res.Status)
  }

  var payload struct {
    Data json.RawMessage \`json:"data"\`
  }
  if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
    panic(err)
  }

  var pretty any
  json.Unmarshal(payload.Data, &pretty)
  out, _ := json.MarshalIndent(pretty, "", "  ")

  fmt.Println(string(out))
}`
        }
      }
    ]
  },
  comparison: {
    diy: 'Rolling your own means fetching HTML, parsing Open Graph and Twitter Cards with goquery, merging JSON-LD and oEmbed, and adding chromedp for JavaScript-injected tags.',
    request:
      'One HTTP request: net/http from the standard library, no module to add'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a CLI tool to a worker fleet',
    dependencies: {
      title: 'Standard Library Only',
      description:
        'net/http and encoding/json ship with Go, so the examples compile with zero external modules.'
    },
    frameworks:
      'Drop it into Gin, Echo, or an enrichment worker as a handler in a few lines.'
  },
  faq: {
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
    }
  }
})
