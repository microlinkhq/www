---
title: 'brand › components'
description: 'Get the computed styles of the buttons, links, inputs, cards and navigation bar of any web page, with their hover and focus states.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It sets whether the [brand](/docs/api/parameters/brand) over the target [url](/docs/api/parameters/url) includes the styles of its components.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: { logo: false, colors: false, typography: false, layout: false, components: true } }} />

It is on whenever brand is. Set it to `false` to skip the components and save the work of extracting them. The example turns the other groups off to return only the components.

```json
{
  "data": {
    "brand": {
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
          },
          "secondary": {
            "background": "#FFFFFFA6",
            "color": "#533AFD",
            "radius": 4,
            "padding": [14.5, 24, 15.5, 24],
            "size": 16,
            "weight": 400,
            "border": "1px solid #B9B9F9",
            "hover": {
              "color": "#2E2B8C",
              "borderColor": "#4032C8"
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

These are the computed styles of the components on the page. Sizes are numbers in pixels, colors are uppercase hex, and `padding` is `[top, right, bottom, left]`. A `radius` that rounds the component into a pill or a circle is `9999`. A component the page does not have is `null`.

- `button`: the `primary` and `secondary` buttons. Each has `background`, `color`, `radius`, `padding`, font `size`, font `weight` and `border`.
- `link`: the text links, with their `color` and `decoration`.
- `input`: the text inputs, with `background`, `color`, `radius`, `padding`, font `size` and `border`.
- `card`: the cards, with `background`, `radius`, `padding`, `border` and `shadow`.
- `nav`: the navigation bar, with its `height`, its `background`, and whether it is `sticky`.

Buttons, links and inputs can also have a `hover` and a `focus` state. Each one lists the properties that change from the resting style, such as the `background` of a button on hover or the `outline` of a focused link.
