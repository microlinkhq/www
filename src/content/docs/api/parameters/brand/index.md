---
title: 'brand'
description: 'Get the design of any web page in one request: logo, colors, fonts, type scale, spacing, radius, shadows, layout and component styles, ready for an AI agent.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <TypeContainer><Type children='<boolean>'/> | <Type children='<object>'/></TypeContainer><br/>
Default: <Type children='false'/>

It returns what an AI agent needs to rebuild the design of the target [url](/docs/api/parameters/url): the identity of the page (logo, colors, fonts) and the design system behind it (type scale, spacing, radius, shadows, components, layout).

To see the answer for any site without writing code, the [DESIGN.md generator](/tools/design-md) reads it and writes a DESIGN.md file for coding agents. The [brand API](/brand) page shows what it returns for a live site.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: true }} />

When it's enabled, a new `brand` data field will be part of the response payload.

```json
{
  "data": {
    "brand": {
      "colorScheme": "light",
      "logo": {
        "icon": {
          "url": "https://images.stripeassets.com/fzn2n1nzq965/4vVgZi0ZMoEzOhkcv7EVwK/8cce6fdcf2733b2ec8e99548908847ed/favicon.png?w=180&h=180",
          "type": "png",
          "width": 180,
          "height": 180
        },
        "wordmark": {
          "url": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI...",
          "type": "svg",
          "width": 60,
          "height": 25
        },
        "dark": null
      },
      "colors": {
        "primary": "#533AFD",
        "accent": null,
        "background": "#FFFFFF",
        "surface": "#F8FAFD",
        "inverse": "#0D1738",
        "text": "#061B31",
        "textMuted": "#50617A",
        "border": "#E5EDF5",
        "palette": [
          { "hex": "#FFFFFF", "usage": 0.59 },
          { "hex": "#0D1738", "usage": 0.19 },
          { "hex": "#F8FAFD", "usage": 0.19 }
        ],
        "variables": {
          "--hds-color-action-bg-solid": "#533AFD",
          "--hds-color-action-bg-solidHover": "#4032C8"
        }
      },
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
          "body": {
            "font": "sohne-var",
            "size": 16,
            "weight": 300,
            "lineHeight": 22.4,
            "letterSpacing": 0
          }
        }
      },
      "layout": {
        "spacing": {
          "base": 4,
          "scale": [4, 8, 12, 16, 20, 24, 32, 64]
        },
        "radius": {
          "scale": [1, 2, 4, 5, 6, 8],
          "full": true
        },
        "shadows": [
          "0 14.088px 21.132px -14.088px #03032740, 0 8.453px 16.906px -8.453px #0000001A",
          "0 3px 6px 0 #1717170F"
        ],
        "maxWidth": 1266,
        "breakpoints": [640, 940, 1280],
        "motion": {
          "durations": [150, 300, 500],
          "easings": ["cubic-bezier(.25,1,.5,1)", "ease", "cubic-bezier(.4,0,.2,1)"]
        }
      },
      "components": {
        "button": {
          "primary": {
            "background": "#533AFD",
            "color": "#FFFFFF",
            "radius": 4,
            "padding": [15.5, 24, 16.5, 24],
            "size": 16,
            "weight": 400,
            "border": null,
            "hover": {
              "background": "#4032C8"
            },
            "focus": {
              "outline": "3px solid #5452FBBF"
            }
          }
        },
        "link": {
          "color": "#061B31",
          "decoration": "none",
          "focus": {
            "outline": "3px solid #5452FBBF"
          }
        },
        "input": null,
        "card": {
          "background": "#FFFFFF",
          "radius": 6,
          "padding": [20, 16, 20, 16],
          "border": "1px solid #E5EDF5",
          "shadow": "0 2px 8px 0 #003B890D, 0 5px 14px 0 #00377014"
        },
        "nav": {
          "height": 76,
          "background": null,
          "sticky": false
        }
      }
    }
  },
  "status": "success"
}
```

The example is trimmed. The full response lists every font, every step of the type scale, and both button variants.

The url can be any page, not only a domain. A company's homepage and its docs often look different, and each one returns its own design. The colors, typography, layout and components come from one browser render.

## Groups

The response is split into five groups. Each one is a query parameter of its own:

- [logo](/docs/api/parameters/brand/logo): the logo variants `icon`, `wordmark` and `dark`.
- [colors](/docs/api/parameters/brand/colors): the color roles, the palette with the share of the page each color covers, and the CSS variables of the page.
- [typography](/docs/api/parameters/brand/typography): the font families with their files, and the type scale.
- [layout](/docs/api/parameters/brand/layout): spacing, radius, shadows, container width, breakpoints and motion.
- [components](/docs/api/parameters/brand/components): the computed styles of buttons, links, inputs, cards and the navigation bar, with hover and focus states.

`brand: true` turns on every group. Pass an object to skip the groups you don't need. A skipped group is not extracted, so the request does less work:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: { logo: true, colors: true, typography: true, layout: false, components: false } }} />

In a query string, use dot notation, such as `brand.layout=false`.

The fields share these units:

- Sizes are numbers in pixels, `lineHeight` included.
- Colors are uppercase hex, such as `#533AFD`, with 8 digits when the color has transparency, such as `#E5EDF580`.
- `padding` is a list of four numbers: `[top, right, bottom, left]`.

A group or a field the page does not expose is `null`. The API never guesses a value.

`colorScheme` in the response is the scheme the page was rendered in: `dark` when the request sends [colorScheme](/docs/api/parameters/colorScheme) as `dark`, and `light` for any other value.

## Combine it with other parameters

These parameters work with brand as they do on every request.

[colorScheme](/docs/api/parameters/colorScheme) set to `dark` extracts the dark theme of the page. It is cached apart from the light one:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: true, colorScheme: 'dark' }} />

[device](/docs/api/parameters/device) or [viewport](/docs/api/parameters/viewport) extract the design at another breakpoint. The default device is `'Macbook Pro 13'`, 1280x800 pixels, the same as for [screenshot](/docs/api/parameters/screenshot). Add a screenshot to get a picture of the page from the same request, and the brand describes that picture:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: true, screenshot: true }} />

[embed](/docs/api/parameters/embed) returns one field as the response body, such as the logo image:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: true, embed: 'brand.logo.icon.url' }} />

[filter](/docs/api/parameters/filter) trims the payload to the fields you name:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: true, filter: 'brand.colors,brand.typography' }} />

[ttl](/docs/api/parameters/ttl), [staleTtl](/docs/api/parameters/staleTtl), [force](/docs/api/parameters/force), [proxy](/docs/api/parameters/proxy) and [headers](/docs/api/parameters/headers) also mean the same as on any other request.

## Pricing

A brand request counts as one request, like a screenshot. Adding [screenshot](/docs/api/parameters/screenshot) to it still counts as one. It is available on every plan, the free endpoint included.

## Errors

The colors, typography, layout and components are read from the rendered page, with its stylesheets and fonts loaded. For that reason, a brand that reads any of them together with [prerender](/docs/api/parameters/prerender) set to `false` fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery). A brand that reads only the [logo](/docs/api/parameters/brand/logo) accepts `prerender: false` and then opens no browser page. Without it, a page is opened only when the [wordmark](/docs/api/parameters/brand/logo) is not found in the HTML or its stylesheets:

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: { logo: true, colors: false, typography: false, layout: false, components: false }, prerender: false }} />

A brand set to anything other than `true`, `false` or an object, a group set to anything other than `true` or `false`, or a group name that does not exist, also fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).

A url that is not an HTML page, such as a PDF, an image or a video, answers with a <Type children='200'/> status and `brand` set to `null`. A brand that reads only the logo opens no browser page, so it answers with its `logo` instead, with `null` for each variant it does not find.
