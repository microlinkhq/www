---
title: 'Which websites block AI agents?'
metaTitle: 'Which Websites Block AI Agents? We Tested 1,000'
subtitle: 'We visited 1,000 of the most popular sites. About one in five said no.'
description: 'We visited 1,000 popular websites as an AI agent and 19% refused. See who blocks, why robots.txt is a poor guide, and how many pages still opened.'
authors:
  - kiko
date: '2027-01-02'
draft: true
---

import { Link } from 'components/elements/Link'
import { BlockersTable, DATASET_URL, ROBOTS, RobotsTable, STUDY } from 'components/pages/blog/which-websites-block-ai-agents'

Your agent asks for a page and gets "Just a moment…" instead. How often does that happen on the sites people really use? And can you see it coming?

On January 2, 2027, we visited the homepage of 1,000 of the most popular websites and wrote down who let us in. Then we took every page that refused us and tried it again through [Microlink](/markdown), the API we make.

**TL;DR**

- **{STUDY.refused} of 1,000 sites ({STUDY.refusedShare}) refused the visit.** Cloudflare was behind {STUDY.cloudflareShare} of them.
- **Saying "I am an AI agent" changed almost nothing.** {STUDY.refusedAsAgent} sites refused the agent, and {STUDY.refused} refused the same script with Chrome's name on it.
- **robots.txt is a poor guide to it.** {STUDY.refusedWithoutBanShare} of the sites that refused us, and whose robots.txt we could read, ban no AI bot in it.
- **Most blocked pages can still be read.** {STUDY.opened} of the {STUDY.refused} ({STUDY.openedShare}) opened through Microlink on the first try.

## Who blocks AI agents

Most sites don't build this themselves. A security service in front of the site decides before your request reaches it:

<BlockersTable />

Names you know are on the list: The New York Times, Reuters, Etsy, eBay, Indeed, Zillow, Stack Overflow, Tesla and LEGO all refused a plain request.

The most popular sites were the most open. Of the top 250, 34 refused us. Of the last 250, 63 did.

## Your agent's name hardly matters

We visited every site twice. Once the script called itself an AI agent, and once it used the name of a normal Chrome browser. The results were nearly the same: {STUDY.refusedAsAgent} refusals against {STUDY.refused}.

So for a script like ours, the name is not what gets it refused. The likely reason is that the visitor is a script at all: it does not run JavaScript, and it does not connect the way a browser does. Changing the user agent did not fix that.

## robots.txt says one thing, the server does another

A robots.txt file is where a site says which bots it wants. We could read it on {ROBOTS.readable} of the 1,000 sites, and {ROBOTS.banAI} ({STUDY.banAIShare}) ban at least one of these ten AI bots from the homepage:

<RobotsTable />

Bots that collect training data are banned almost twice as often as the ones that fetch a page because a person asked.

But the file and the server often disagree, in both directions:

- **Banned, yet served.** {ROBOTS.banAIButServed} of the {ROBOTS.banAI} sites that ban an AI bot ({STUDY.banAIButServedShare}) still gave our script the page. BBC, CNN, Pinterest and Spotify are four of them.
- **Not banned, yet refused.** Of the {ROBOTS.refusedReadable} sites that refused us and have a readable robots.txt, {ROBOTS.refusedWithoutBan} ban no AI bot. Etsy, Indeed, Britannica and LEGO are four of them.

Read robots.txt to learn what a site wants, and respect it. Don't use it to guess whether your request will work.

## Most blocked pages still opened

We sent each refused page through Microlink once, on a paid key, with the same request for all of them. It notices the block, then tries again with a real browser or a different network. {STUDY.opened} of {STUDY.refused} came back as the real page.

The other {STUDY.notOpened} did not. Some returned an error, and some returned a CAPTCHA or a page with no text, which we counted as a failure. No tool opens everything, and ours does not either.

This is the whole request:

```bash
curl -G 'https://pro.microlink.io' \
  -H 'x-api-key: YOUR_API_KEY' \
  --data-urlencode 'url=https://www.w3.org' \
  -d 'markdown=true' \
  -d 'meta=false'
```

The page is in `data.markdown`, ready for a model to read. You don't pick a proxy or set up a browser, and [the retry past a block](/docs/api/parameters/proxy) works with any API key, the free one too. When Microlink can tell that a block stopped it, you get a clear [error code](/docs/api/basics/error-codes#eproxyneeded). It does not catch every one, so check the text before your agent trusts it.

## How we tested

- **The sites.** We went down the [Tranco list](https://tranco-list.eu/list/WNVN9) of popular domains until we had 1,000 working websites, which took us to position 1,453. Many popular domains are not websites: they serve files or data for other sites. We left out the ones that showed no page to anyone.
- **The visits.** One request per visit to the homepage, without running JavaScript, from a home internet connection in Europe. The tables, the counts and the CSV come from the visits under Chrome's name, which we call plain visits.
- **What counts as refused.** A challenge or block page that [is-antibot](https://github.com/microlinkhq/is-antibot), our open-source library, could name, or an error such as 403 or 429 on a site that works in a browser.
- **What we fixed by hand.** We read the unclear results. Five were not blocks, such as Yahoo Japan, which is closed to all of Europe. Seven pages that seemed to open had no real content, so we counted them as failures.
- **Does it repeat?** We ran the plain visits again the same day and got {STUDY.refusedOnRepeat} refusals instead of {STUDY.refused}.

What this does not tell you: we only tried homepages, and inner pages are often stricter. An agent running on a cloud server will probably be refused more often than a home connection. And we sell one of the tools in this test, so check it yourself.

<Link href={DATASET_URL} isInternal externalIcon={false}>Download the results for all 1,000 sites</Link> as a CSV. Use them as you like, with a link to this page.

## Try it on the page that blocked you

Take the URL your agent could not read and send it through the request above. Get a [free API key](https://dashboard.microlink.io/signup), or connect your agent through the [MCP server](/integrations).
