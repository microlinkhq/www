import { SECTION_VERTICAL_SPACING, theme } from 'theme'
import {
  CircleCheckBig,
  Code,
  Cpu,
  Eye,
  FileText,
  PanelLeft
} from 'lucide-react'
import React from 'react'

import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Text from 'components/elements/Text'

import {
  SharingDebuggerStepFixMini,
  SharingDebuggerStepScoreMini,
  SharingDebuggerStepUrlMini
} from 'components/patterns/ExtensionStory/mockups'
import { ExtensionFeatures } from 'components/patterns/ExtensionStory/ExtensionFeatures'
import { ExtensionHero } from 'components/patterns/ExtensionStory/ExtensionHero'
import { ExtensionLanding } from 'components/patterns/ExtensionStory/ExtensionLanding'
import { ExtensionOverview } from 'components/patterns/ExtensionStory/ExtensionOverview'
import { ExtensionPricing } from 'components/patterns/ExtensionStory/ExtensionPricing'
import { ExtensionSteps } from 'components/patterns/ExtensionStory/ExtensionSteps'
import { getExtension } from 'components/patterns/ExtensionStory/extensions'
import { extensionStructured } from 'components/patterns/ExtensionStory/structured'

const EXTENSION = getExtension('chrome/sharing-debugger')

const HERO_SPACING = { pt: [3, 3, 4, 4], pb: SECTION_VERTICAL_SPACING }

const SECTION_SPACING = { py: SECTION_VERTICAL_SPACING }

const FEATURES = [
  {
    icon: CircleCheckBig,
    title: '17 checks, two lenses',
    body: 'Sharing checks cover title and description length, image presence, resolution and aspect ratio, HTTPS, publisher, and logo. SEO checks cover title and description length, language, canonical and redirect hygiene, tracking parameters, duplicate title and description, freshness, and author.'
  },
  {
    icon: Eye,
    title: '8 platform previews',
    body: 'See the card WhatsApp, Facebook, Google, Telegram, LinkedIn, X, Discord, and Slack will render for your URL, before you share the link anywhere.'
  },
  {
    icon: PanelLeft,
    title: 'Keeps up as you browse',
    body: 'The side panel stays open while you move around. Switch tabs and Use Tab follows you, so auditing a whole site is paste, read, fix, next page. Nothing to reopen.'
  },
  {
    icon: Code,
    title: 'Copy-ready fix tags',
    body: 'Every error and warning ships the exact HTML tag that fixes it, with Open Graph and Twitter Card variants together. Copy the snippet, paste it into your page, and re-run the check to confirm the card is right.'
  },
  {
    icon: Cpu,
    title: 'An LLM prompt that fixes it',
    body: 'Each panel copies a structured prompt with its errors, warnings, and suggested tags. Hand it to Claude or your coding agent: the prompt makes it ask permission before every step and refuse to invent values it does not have.'
  },
  {
    icon: FileText,
    title: 'The raw metadata, one click away',
    body: 'Expand Raw Metadata to read the full normalized JSON the API returned for your URL: the same payload you get from the Metadata API when you call it from your own code.'
  }
]

const STEPS = [
  {
    kicker: 'Point it at a URL',
    title: 'Open the side panel on any page.',
    body: 'Click the extension icon and Chrome opens the side panel next to whatever you are reading. Paste a URL or hit Use Tab to analyze the current page. The extension pulls its live metadata through the Microlink API.',
    visual: <SharingDebuggerStepUrlMini />
  },
  {
    kicker: 'Read the verdict',
    title: 'Three scores, every check explained.',
    body: 'Overall, Sharing, and SEO scores land in seconds, with every check listed as a pass, info, warning, or error, and the passed ones collapsed behind a count until you want them. Flip through the preview pane to see the exact card each platform will render.',
    visual: <SharingDebuggerStepScoreMini />
  },
  {
    kicker: 'Copy the fix',
    title: 'Exact tags, ready to paste.',
    body: 'Every error and warning ships with the HTML tag that fixes it. Copy a single tag, or copy the panel’s LLM fix prompt and let your coding agent apply every change, asking your permission at each step. Re-run the check to confirm the card is fixed.',
    visual: <SharingDebuggerStepFixMini />
  }
]

const SharingDebuggerExtensionPage = () => (
  <ExtensionLanding
    extension={EXTENSION}
    callToAction={{
      headlinePrefix: 'Ready to debug',
      headlineAccent: 'every link you ship',
      body: 'The extension runs on the Microlink Metadata API, the same endpoint you can call from your own code to turn any URL into structured, normalized metadata.'
    }}
  >
    <ExtensionHero
      extension={EXTENSION}
      headline='Debug link previews'
      headlineAccent='before you hit publish'
      tryHref='/tools/sharing-debugger'
      tryLabel='Try it online now'
      note={<>Version 1.0.0 · Free · Chrome&nbsp;114+</>}
      spacing={HERO_SPACING}
    >
      <b>Microlink: Sharing Debugger</b> lives in Chrome&apos;s side panel.
      Point it at any URL (or the tab you&apos;re reading) and get sharing and
      SEO scores in seconds, link previews for 8&nbsp;platforms, and copy-ready
      tags that fix every issue. Powered by the{' '}
      <Link href='/metadata'>Microlink Metadata API</Link>.
    </ExtensionHero>
    <ExtensionOverview
      extension={EXTENSION}
      title='From blank cards to perfect previews'
      spacing={SECTION_SPACING}
    >
      <Text as='p' css={theme({ pb: 4 })}>
        You ship a page, paste the link in Slack, and the card comes up blank:
        wrong title, missing image, stale description. Every platform reads your
        metadata differently, and the first time you find out is usually in
        front of your audience. This extension checks the page the way crawlers
        do: it resolves the live metadata through the Microlink API (the
        normalized title, description, image, publisher, logo, language, author,
        date, and canonical URL a crawler actually ends up with), then runs 17
        checks across two lenses. Sharing covers title and description length,
        image presence, resolution and aspect ratio, HTTPS, publisher, and logo.
        SEO covers title and description length, language, canonical and
        redirect hygiene, tracking parameters, duplicate title and description,
        content freshness, and author.
      </Text>
      <Text as='p' css={theme({ pb: 4 })}>
        Each category gets a score, every check comes back as a pass, info,
        warning, or error, and the preview pane renders the card WhatsApp,
        Facebook, Google, Telegram, LinkedIn, X, Discord, and Slack will show,
        so you can fix the tags before anyone sees them broken. A Raw Metadata
        panel keeps the full normalized API response one click away, so you can
        see exactly what a crawler resolves before you write a single tag.
      </Text>
      <Text as='p'>
        The scores are arithmetic, not opinion. Each lens starts at 100 and
        loses 22 points per error, 10 per warning, and 4 per info finding; the
        overall score is the average of the two. In the panel, 85 and above
        reads green, 65 and above amber, anything lower red. A number you can
        act on, and the same number every time you re-run the check.
      </Text>
    </ExtensionOverview>
    <ExtensionSteps
      extension={EXTENSION}
      title='Paste a URL, read the verdict, copy the fix'
      steps={STEPS}
      spacing={SECTION_SPACING}
    />
    <ExtensionFeatures
      extension={EXTENSION}
      title='Everything the online debugger does, one panel away'
      features={FEATURES}
      spacing={SECTION_SPACING}
    />
    <ExtensionPricing
      extension={EXTENSION}
      infrastructure='It runs on the same infrastructure that extracts structured metadata from millions of URLs every week for paying customers.'
      upgradeQuestion='Auditing a whole site?'
      spacing={SECTION_SPACING}
    />
  </ExtensionLanding>
)

export const Head = () => (
  <Meta
    title='Sharing Debugger Chrome Extension: Fix Link Previews & SEO'
    noSuffix
    description='Debug sharing and SEO metadata from Chrome’s side panel. Score any URL, preview its link card across 8 platforms, and copy ready-to-paste fix tags. Free.'
    schemaType='SoftwareApplication'
    structured={[
      extensionStructured({
        extension: EXTENSION,
        description:
          'Chrome extension that debugs social sharing and SEO metadata: score any URL, preview its link card across 8 platforms, and copy ready-to-paste fix tags, powered by Microlink.',
        details: {
          softwareVersion: '1.0.0',
          fileSize: '83.48 kB',
          permissions: 'storage, activeTab, tabs, sidePanel',
          featureList: [
            '17 sharing and SEO metadata checks',
            'Link card previews for WhatsApp, Facebook, Google, Telegram, LinkedIn, X, Discord, and Slack',
            'Copy-ready Open Graph and Twitter Card fix tags',
            'Copyable LLM fix prompt for coding agents',
            'Raw normalized metadata inspector'
          ]
        }
      })
    ]}
  />
)

export default SharingDebuggerExtensionPage
