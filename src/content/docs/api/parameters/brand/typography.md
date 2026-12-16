---
title: 'brand › typography'
description: 'Get the fonts of any web page with their files and source, and its type scale from headings to body and code text, with sizes in pixels.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It sets whether the [brand](/docs/api/parameters/brand) over the target [url](/docs/api/parameters/url) includes the fonts and the type scale of the page.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: { logo: false, colors: false, typography: true, layout: false, components: false } }} />

It is on whenever brand is. Set it to `false` to skip the typography and save the work of extracting it. The example turns the other groups off to return only the typography.

```json
{
  "data": {
    "brand": {
      "typography": {
        "fonts": [
          {
            "family": "sohne-var",
            "role": "sans",
            "fallbacks": ["SF Pro Display", "sans-serif"],
            "variable": true,
            "weights": [1, 1000],
            "source": "self-hosted",
            "files": [
              {
                "url": "https://b.stripecdn.com/mkt-ssr-statics/assets/Sohne-lxja1gkt.woff2",
                "format": "woff2-variations",
                "weight": "1 1000",
                "style": "normal"
              }
            ]
          },
          {
            "family": "SourceCodePro",
            "role": "mono",
            "fallbacks": ["SFMono-Regular", "monospace"],
            "variable": false,
            "weights": [500],
            "source": "self-hosted",
            "files": [
              {
                "url": "https://b.stripecdn.com/mkt-ssr-statics/assets/SourceCodePro-Medium-dfwfxz4j.woff2",
                "format": "woff2",
                "weight": "500",
                "style": "normal"
              }
            ]
          }
        ],
        "scale": {
          "display": null,
          "h1": {
            "font": "sohne-var",
            "size": 48,
            "weight": 300,
            "lineHeight": 55.2,
            "letterSpacing": -0.96
          },
          "h2": {
            "font": "sohne-var",
            "size": 32,
            "weight": 300,
            "lineHeight": 35.2,
            "letterSpacing": -0.64
          },
          "h3": {
            "font": "sohne-var",
            "size": 26,
            "weight": 300,
            "lineHeight": 29.12,
            "letterSpacing": -0.26
          },
          "h4": {
            "font": "sohne-var",
            "size": 16,
            "weight": 400,
            "lineHeight": 22.4,
            "letterSpacing": 0
          },
          "lead": {
            "font": "sohne-var",
            "size": 18,
            "weight": 300,
            "lineHeight": 25.2,
            "letterSpacing": 0
          },
          "body": {
            "font": "sohne-var",
            "size": 16,
            "weight": 300,
            "lineHeight": 22.4,
            "letterSpacing": 0
          },
          "small": {
            "font": "sohne-var",
            "size": 12,
            "weight": 300,
            "lineHeight": 17.4,
            "letterSpacing": 0
          },
          "code": {
            "font": "monospace",
            "size": 12,
            "weight": 500,
            "lineHeight": 24,
            "letterSpacing": 0
          }
        }
      }
    }
  },
  "status": "success"
}
```

`fonts` lists the font families of the page. Each one has:

- `family`: the name the page uses for it in CSS.
- `role`: what it is used for: `sans`, `serif`, `mono` or `display`.
- `fallbacks`: the families the page lists after it.
- `variable`: whether it is a variable font.
- `weights`: the weights of the family. For a variable font, it is the range it covers, as `[min, max]`.
- `source`: where the font comes from: `google`, `adobe`, `self-hosted` or `system`.
- `files`: the font files, each with its `url`, `format`, `weight` and `style`.

`scale` has the text styles of the page: `display`, `h1` to `h4`, `lead`, `body`, `small` and `code`. Each style has:

- `font`: the font family.
- `size`: the font size in pixels.
- `weight`: the font weight.
- `lineHeight`: the line height in pixels.
- `letterSpacing`: the letter spacing in pixels.

`body` is the style that covers the most characters of the page, not the style of the first paragraph. A style the page does not use is `null`.
