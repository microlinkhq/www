---
title: 'Insights'
description: 'Analyze any URL with Microlink Insights, choose between technology detection and Lighthouse audits, and move quickly to the right next step.'
---

import { Figcaption } from 'components/markdown/Figcaption'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Link } from 'components/elements/Link'
import ProBadge from 'components/patterns/ProBadge/ProBadge'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

Running Insights requires two parameters: the target `url` and `insights`.

Use `insights: true` to run both technology detection and a Lighthouse audit, or pass an object when you want only one of them.

<MultiCodeEditorInteractive mqlCode={{ url: 'https://vercel.com', insights: true, meta: false }} />

<Figcaption>Run the request and look for the analysis under <code>data.insights</code>.</Figcaption>

## SDK installation

To run the JavaScript examples with the SDK, install `microlink.io`:

```bash
npm install microlink.io --save
```

It works in Node.js, Edge runtimes, and the browser. See the <Link href='/docs/sdk/getting-started/overview' children='SDK overview' /> for the environment-specific setup.

If you are using another language, you do not need to install the SDK to follow this guide. You can use the terminal examples or call the API directly from any HTTP client.

## How it works

Switch to an `insights` object when you want only one analysis:

<MultiCodeEditorInteractive
  height={240}
  mqlCode={{
    url: 'https://vercel.com',
    insights: {
      technologies: true,
      lighthouse: false
    },
    meta: false
  }}
/>

In practice, you will usually read one of these fields:

- `data.insights.technologies`
- `data.insights.lighthouse`

## Choose a mode

| Need | Best option | Why |
|------|-------------|-----|
| You want to identify the site's stack | `insights: { technologies: true, lighthouse: false }` | Faster and lighter |
| You want a Lighthouse audit | `insights: { technologies: false, lighthouse: true }` | Focuses on report generation |
| You want both | `insights: true` | Runs the full Insights flow |

## Keep it light

If Insights is the only thing you need, skip metadata and keep only the Insights payload:

<MultiCodeEditorInteractive
  height={220}
  mqlCode={{
    url: 'https://vercel.com',
    insights: {
      technologies: true,
      lighthouse: false
    },
    meta: false,
    filter: 'insights'
  }}
/>

<Figcaption>Use <code>meta: false</code> and <code>filter: 'insights'</code> to keep the request lighter and the response smaller.</Figcaption>

If you run repeated checks, you can also add [ttl](/docs/api/parameters/ttl) <ProBadge /> or [staleTtl](/docs/api/parameters/staleTtl) <ProBadge /> to cache expensive runs.

## Free tier and API key

Sign up for a free API key at [dashboard.microlink.io](https://dashboard.microlink.io/signup): **{FREE_PLAN_REQUESTS_PER_DAY} free requests per day** with configurable cache TTL, custom headers, and proxy support included. For production volume, a <ProBadge /> plan raises the quota on the same key.

See the <Link href='/docs/api/basics/authentication' children='authentication' /> and <Link href='/docs/api/basics/rate-limit' children='rate limit' /> docs for details.

## What's next

- **[Technology detection](/docs/guides/insights/technology-detection)**: identify frameworks, CDNs, analytics tools, and other technologies behind a site.
- **[Lighthouse reports](/docs/guides/insights/lighthouse-reports)**: generate JSON, HTML, or CSV Lighthouse audits and tune report settings.
- **[Caching and performance](/docs/guides/insights/caching-and-performance)**: cache expensive runs, skip unnecessary work, and verify response behavior.
- **[Troubleshooting](/docs/guides/insights/troubleshooting)**: fix missing results, slow requests, private-page issues, and blocked sites.

## See also

- <Link href='/docs/guides/metadata' children='Metadata' />: if you need link preview data alongside site analysis.
- <Link href='/docs/guides/screenshot' children='Screenshot' />: if you want a visual capture of the analyzed site.
