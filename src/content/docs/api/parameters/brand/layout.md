---
title: 'brand › layout'
description: 'Get the layout of any web page: spacing scale, corner radius, shadows, container width, breakpoints and motion timing, with sizes in pixels.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It sets whether the [brand](/docs/api/parameters/brand) over the target [url](/docs/api/parameters/url) includes the layout of the page.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: { logo: false, colors: false, typography: false, layout: true, components: false } }} />

It is on whenever brand is. Set it to `false` to skip the layout and save the work of extracting it. The example turns the other groups off to return only the layout.

```json
{
  "data": {
    "brand": {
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
          "0 3px 6px 0 #1717170F",
          "0 15px 35px 0 #17171714",
          "0 16px 32px 0 #32325D1F",
          "0 2px 8px 0 #003B890D, 0 5px 14px 0 #00377014"
        ],
        "maxWidth": 1266,
        "breakpoints": [400, 480, 600, 640, 706, 840, 940, 970, 1115, 1264, 1280, 1285, 1295, 1300, 1609],
        "motion": {
          "durations": [150, 300, 500],
          "easings": ["cubic-bezier(.25,1,.5,1)", "ease", "cubic-bezier(.4,0,.2,1)"]
        }
      }
    }
  },
  "status": "success"
}
```

Sizes are numbers in pixels. The fields are:

- `spacing`: the `base` unit of the spacing, and the `scale` of spacing values the page uses.
- `radius`: the `scale` of corner radius values the page uses. A radius set in percent, or one at least half as large as the shorter side of its element, is not part of the scale: `full` is `true` when the page has one, as for pill buttons or round avatars.
- `shadows`: up to 5 box shadows, most used first.
- `maxWidth`: the width of the main container.
- `breakpoints`: the widths of the media queries of the page.
- `motion`: the `durations` of its transitions and animations in milliseconds, and their `easings`.
