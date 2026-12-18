import { colors } from 'theme'
import React from 'react'
import {
  Bot as BotIcon,
  Layers as LayersIcon,
  MonitorSmartphone as MonitorIcon,
  Ruler as RulerIcon
} from 'lucide-react'

import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_REQUESTS_PER_DAY,
  KEYLESS_REQUESTS_PER_DAY
} from 'helpers/free-tier'

export const ACCENT = colors.grape7

export const TIMINGS_ACCENT = `radial-gradient(
  circle at center right,
  ${colors.grape9} 0%,
  ${colors.grape9} 48%,
  ${colors.grape8} 48%,
  ${colors.grape8} 52%,
  ${colors.grape7} 52%,
  ${colors.grape7} 65%,
  ${colors.grape6} 65%,
  ${colors.grape6} 79%,
  ${colors.grape5} 79%,
  ${colors.grape5} 100%
)`

export const HERO = {
  title: 'Brand API for any website',
  description:
    'Send a URL, get its design back: logo, colors, fonts, type scale, spacing, shadows and component styles, read from a live browser render of the page.',
  cta: 'brand:hero',
  ctaLabel: 'Get your free API key',
  secondaryHref: '/docs/api/parameters/brand',
  secondaryLabel: 'Read the docs'
}

export const TIMINGS = {
  title: 'Send the URL',
  subtitle: 'Get the design back',
  stats: [
    { value: '1', label: 'Request per brand' },
    {
      value: String(KEYLESS_REQUESTS_PER_DAY),
      label: 'Free requests a day, no key'
    },
    { value: '99.9', unit: '%', label: 'SLA on paid plans' }
  ]
}

export const CAPABILITIES = {
  title: 'More than',
  titleAccent: 'a logo and a color.',
  titleBreak: false,
  items: [
    {
      icon: RulerIcon,
      title: 'The design system, measured',
      description: (
        <>
          The{' '}
          <Link href='/docs/api/parameters/brand/typography'>type scale</Link>{' '}
          from display to small, plus{' '}
          <Link href='/docs/api/parameters/brand/layout'>
            spacing, radius, shadows, breakpoints and motion
          </Link>
          , read from the computed styles of the rendered page.
        </>
      )
    },
    {
      icon: LayersIcon,
      title: 'Components with their states',
      description: (
        <>
          <Link href='/docs/api/parameters/brand/components'>
            Buttons, links, inputs, cards and the navigation bar
          </Link>{' '}
          with their colors, radius, padding and type, plus the hover and focus
          states.
        </>
      )
    },
    {
      icon: MonitorIcon,
      title: 'Any page, theme or device',
      description: (
        <>
          A docs page and a homepage each return their own design. Set{' '}
          <Link href='/docs/api/parameters/colorScheme'>colorScheme</Link> to
          get the dark theme, or{' '}
          <Link href='/docs/api/parameters/device'>device</Link> for another
          breakpoint, with a{' '}
          <Link href='/docs/api/parameters/screenshot'>screenshot</Link> from
          the same render.
        </>
      )
    },
    {
      icon: BotIcon,
      title: 'Ready for coding agents',
      description: (
        <>
          Hand the JSON to an AI agent to build on brand, or turn it into a
          DESIGN.md file with the{' '}
          <Link href='/tools/design-md'>DESIGN.md generator</Link>. The{' '}
          <Link href='/integrations'>Microlink MCP</Link> gives agents the same
          answer.
        </>
      )
    }
  ]
}

export const PRICING_CAPTION = `A brand request counts as one request, on every plan. Sign up for a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day, no credit card. Paid plans add volume and production controls.`

export const CTA = {
  outcome: 'turning any website into its design system',
  cta: 'brand:footer-cta'
}

export const FAQ_TITLE = 'Brand API FAQ'

export const FAQ_CAPTION =
  'Everything you need to know about the Microlink brand API.'

export const FAQ_ITEMS = [
  {
    question: 'What does the brand API return?',
    text: 'Five groups from one render: logo (icon, wordmark and dark variant), colors (roles, palette with the share of the page each color covers, and the CSS variables), typography (font families with their files and the type scale), layout (spacing, radius, shadows, container width, breakpoints and motion) and components (buttons, links, inputs, cards and the navigation bar, with hover and focus states).',
    answer: (
      <>
        <div>
          Five groups from one render:{' '}
          <Link href='/docs/api/parameters/brand/logo'>logo</Link> (icon,
          wordmark and dark variant),{' '}
          <Link href='/docs/api/parameters/brand/colors'>colors</Link> (roles,
          palette with the share of the page each color covers, and the CSS
          variables),{' '}
          <Link href='/docs/api/parameters/brand/typography'>typography</Link>{' '}
          (font families with their files and the type scale),{' '}
          <Link href='/docs/api/parameters/brand/layout'>layout</Link> (spacing,
          radius, shadows, container width, breakpoints and motion) and{' '}
          <Link href='/docs/api/parameters/brand/components'>components</Link>{' '}
          (buttons, links, inputs, cards and the navigation bar, with hover and
          focus states).
        </div>
      </>
    )
  },
  {
    question: 'Can I extract design tokens from a website?',
    text: 'Yes. Colors come back by role next to the CSS variables that set colors, lengths and fonts, typography as a scale from display to small, and layout as spacing, radius, shadow, breakpoint and motion scales. Map them to your own tokens, or turn them into a DESIGN.md file with the DESIGN.md generator.',
    answer: (
      <>
        <div>
          Yes. Colors come back by role next to the CSS variables that set
          colors, lengths and fonts, typography as a scale from display to
          small, and layout as spacing, radius, shadow, breakpoint and motion
          scales.
        </div>
        <div>
          Map them to your own tokens, or turn them into a DESIGN.md file with
          the <Link href='/tools/design-md'>DESIGN.md generator</Link>.
        </div>
      </>
    )
  },
  {
    question: 'I only need the logo. Which API should I use?',
    text: 'The logo API. It returns the logo of any URL from the page markup, the DNS BIMI record or the favicon, with its palette, in a lighter request.',
    answer: (
      <>
        <div>
          The <Link href='/logo'>logo API</Link>. It returns the logo of any URL
          from the page markup, the DNS BIMI record or the favicon, with its
          palette, in a lighter request.
        </div>
      </>
    )
  },
  {
    question: 'Can I get the design of one page, not the whole domain?',
    text: 'Yes. The url can be any page. A company homepage and its docs often look different, and each one returns its own design.'
  },
  {
    question: 'Can I get the dark theme?',
    text: 'Yes. Set colorScheme to dark and the page is rendered in its dark theme. The response says which scheme it measured, and the dark answer is cached apart from the light one.',
    answer: (
      <>
        <div>
          Yes. Set{' '}
          <Link href='/docs/api/parameters/colorScheme'>colorScheme</Link> to
          dark and the page is rendered in its dark theme.
        </div>
        <div>
          The response says which scheme it measured, and the dark answer is
          cached apart from the light one.
        </div>
      </>
    )
  },
  {
    question: 'Can I ask only for the groups I need?',
    text: 'Yes. Pass an object instead of true, such as brand.layout=false in a query string. A skipped group is not extracted, so the request does less work. A brand that reads only the logo opens no browser page at all.',
    answer: (
      <>
        <div>
          Yes. Pass an object instead of true, such as brand.layout=false in a
          query string. A skipped group is not extracted, so the request does
          less work.
        </div>
        <div>
          A brand that reads only the{' '}
          <Link href='/docs/api/parameters/brand/logo'>logo</Link> opens no
          browser page at all.
        </div>
      </>
    )
  },
  {
    question: 'How do I use it with an AI agent?',
    text: 'Give the agent the JSON response, or call the API from the Microlink MCP server. To hand a coding agent a file, the DESIGN.md generator turns the same answer into a DESIGN.md.',
    answer: (
      <>
        <div>
          Give the agent the JSON response, or call the API from the{' '}
          <Link href='/integrations'>Microlink MCP server</Link>.
        </div>
        <div>
          To hand a coding agent a file, the{' '}
          <Link href='/tools/design-md'>DESIGN.md generator</Link> turns the
          same answer into a DESIGN.md.
        </div>
      </>
    )
  },
  {
    question: 'What happens when a page does not expose a value?',
    text: 'The field is null. The API never guesses a value, so a null tells you the page does not define it.'
  },
  {
    question: 'How much does a brand request cost?',
    text: `A brand request counts as one request, like a screenshot, and adding a screenshot to it still counts as one. It works on every plan: the free endpoint answers ${KEYLESS_REQUESTS_PER_DAY} requests per day without a key, and a free API key gives ${FREE_PLAN_REQUESTS_PER_DAY} per day.`,
    answer: (
      <>
        <div>
          A brand request counts as one request, like a screenshot, and adding a
          screenshot to it still counts as one.
        </div>
        <div>
          It works on every plan: the free endpoint answers{' '}
          {KEYLESS_REQUESTS_PER_DAY} requests per day without a key, and a free
          API key gives {FREE_PLAN_REQUESTS_PER_DAY} per day. See{' '}
          <Link href='/pricing'>pricing</Link>.
        </div>
      </>
    )
  }
]

export const META = {
  title: 'Brand API: Logo, Colors, Fonts & Design System from a URL',
  description: `Get the logo, colors, fonts, type scale, spacing and component styles of any website in one API call, read live from a real browser. Free API key, ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests/day.`,
  structuredName: 'Microlink Brand API',
  structuredDescription:
    'A developer API that renders any URL in a real browser and returns its design: logo variants, color roles and palette, fonts and type scale, spacing, radius, shadows, motion and component styles with hover and focus states.',
  keywords: [
    'brand api',
    'brand data api',
    'design system extraction api',
    'extract design tokens from website',
    'website design tokens api',
    'website fonts api'
  ],
  about: [
    { name: 'Brand', sameAs: 'https://en.wikipedia.org/wiki/Brand' },
    {
      name: 'Design system',
      sameAs: 'https://en.wikipedia.org/wiki/Design_system'
    },
    { name: 'Typography', sameAs: 'https://en.wikipedia.org/wiki/Typography' }
  ]
}
