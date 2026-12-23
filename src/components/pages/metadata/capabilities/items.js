import React from 'react'
import { CapabilityList as SharedCapabilityList } from 'components/patterns/CapabilityList'
import { ACCENT } from '../shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { LineIcon } from 'components/icons/LineIcon'

const CAPABILITIES = [
  {
    icon: (
      <LineIcon>
        <path d='M9 4H8a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1' />
        <path d='M15 4h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1' />
      </LineIcon>
    ),
    title: 'Every source merged, zero parsing',
    description: (
      <>
        Open Graph, Twitter Cards, JSON-LD, oEmbed, microdata, RDFa, and HTML
        tags combined into <b>one unified schema</b>. Stop writing{' '}
        <b>per-site fallback logic</b> and ship consistent previews at scale.
      </>
    )
  },
  {
    icon: (
      <LineIcon>
        <rect x='3' y='3' width='18' height='18' rx='2' />
        <circle cx='9' cy='9' r='2' />
        <path d='m21 15-5-5L5 21' />
      </LineIcon>
    ),
    title: 'Brand-ready visuals out of the box',
    description: (
      <>
        Get high-resolution images, logos, favicons, and the{' '}
        <b>dominant color palette</b> for every URL, perfect for{' '}
        <b>rich link cards and theming</b> without manual art direction.
      </>
    )
  },
  {
    icon: (
      <LineIcon>
        <path d='M13 2 3 14h9l-1 8 10-12h-9l1-8z' />
      </LineIcon>
    ),
    title: 'Real browser, SPA-ready rendering',
    description: (
      <>
        Pages that need JavaScript run in a <b>real headless Chrome session</b>{' '}
        that executes JavaScript, hydrates SPAs, and waits for selectors, so you
        get accurate metadata from dynamic pages that <b>plain scrapers miss</b>
        .
      </>
    )
  },
  {
    icon: (
      <LineIcon>
        <circle cx='12' cy='12' r='10' />
        <path d='M2 12h20' />
        <path d='M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z' />
      </LineIcon>
    ),
    title: 'Production-grade edge infrastructure',
    description: (
      <>
        Global CDN caching, automatic retries, and a <b>99.9% uptime SLA</b> on
        paid plans handle the scraping complexity for you, with a{' '}
        <b>
          free API key with {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests per day
        </b>{' '}
        to get started.
      </>
    )
  }
]

export const CapabilityList = () => (
  <SharedCapabilityList
    items={CAPABILITIES}
    accent={ACCENT}
    wrapOnTablet
    mutedDescription
  />
)
