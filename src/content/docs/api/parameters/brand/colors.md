---
title: 'brand › colors'
description: 'Get the colors of any web page by role, such as primary, background and text, plus its palette by area and the CSS variables it declares.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<boolean>'/><br/>
Default: <Type children='true'/>

It sets whether the [brand](/docs/api/parameters/brand) over the target [url](/docs/api/parameters/url) includes the colors of the page.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://stripe.com', brand: { logo: false, colors: true, typography: false, layout: false, components: false } }} />

It is on whenever brand is. Set it to `false` to skip the colors and save the work of extracting them. The example turns the other groups off to return only the colors.

```json
{
  "data": {
    "brand": {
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
          { "hex": "#F8FAFD", "usage": 0.19 },
          { "hex": "#F2F7FE", "usage": 0.022 },
          { "hex": "#533AFD", "usage": 0.0062 }
        ],
        "variables": {
          "--hds-color-action-bg-solid": "#533AFD",
          "--hds-color-action-bg-solidHover": "#4032C8",
          "--hds-color-action-focus-outerSoft": "#5452FBBF",
          "--hds-canary-ui-stroke": "#E5EDF580",
          "--hds-canary-font-size-xl-01": "2.5rem"
        }
      }
    }
  },
  "status": "success"
}
```

Colors are uppercase hex, with 8 digits when the color has transparency.

Each role is one color, or `null` when the page does not have it:

- `primary`: the strongest saturated color backed by a control, a link or a brand variable the page declares. When there is none, it is the color of the logo.
- `accent`: a second brand color.
- `background`: the background of the page.
- `surface`: the background of raised areas, such as cards and panels.
- `inverse`: the background of inverted areas, such as a dark footer.
- `text`: the color of the body text.
- `textMuted`: the color of secondary text.
- `border`: the color of borders and dividers.

`palette` lists up to 8 colors painted on the page, most used first. Each entry has:

- `hex`: the color.
- `usage`: the share of the painted area the color covers, from <Type children='0'/> to <Type children='1'/>.

`variables` holds up to 100 CSS custom properties of the page that set a color, a length or a font, sorted by name. Variables of CSS frameworks, such as Tailwind's `--tw-*`, are left out. Colors are converted to hex. Lengths and fonts keep the value the page declares, such as `2.5rem`.
