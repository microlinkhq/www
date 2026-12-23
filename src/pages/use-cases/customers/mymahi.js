import { layout, theme } from 'theme'
import React from 'react'

import Meta from 'components/elements/Meta/Meta'
import Text from 'components/elements/Text'

import { ACCENT } from 'components/patterns/CustomerStory/customers'
import { CustomerAbout } from 'components/patterns/CustomerStory/CustomerAbout'
import { CustomerHero } from 'components/patterns/CustomerStory/CustomerHero'
import { CustomerLanding } from 'components/patterns/CustomerStory/CustomerLanding'
import { CustomerReasons } from 'components/patterns/CustomerStory/CustomerReasons'
import { CustomerThanks } from 'components/patterns/CustomerStory/CustomerThanks'
import { CustomerUsage } from 'components/patterns/CustomerStory/CustomerUsage'
import { FlowDiagram } from 'components/patterns/CustomerStory/FlowDiagram'
import { getCustomer } from 'components/patterns/CustomerStory/get-customer'
import {
  Figure,
  FigureImage
} from 'components/patterns/CustomerStory/primitives'

const CUSTOMER = getCustomer('mymahi')

const WEBSITE = 'https://mymahi.com'

const REASONS = [
  {
    kicker: 'Reliability',
    title: 'One API for every link a teacher pastes.',
    body: 'Newsfeed links come from anywhere: news sites, Google Docs, YouTube, government pages, school portals. Microlink handles all of them through a single endpoint, so MyMahi doesn\'t have to maintain per-domain parsers or fall back to "title-only" cards.'
  },
  {
    kicker: 'Performance',
    title: 'Cache once, serve forever.',
    body: "Microlink runs at the moment a link is shared. The metadata is then cached in MyMahi's own database, so loading the Newsfeed is just a database read. Students on slow school connections see their feed render instantly."
  },
  {
    kicker: 'Stack simplicity',
    title: 'No browser pool to operate.',
    body: "Scraping arbitrary web pages reliably means running a fleet of headless browsers, dealing with bot detection, and patching breakage forever. Outsourcing that to Microlink lets MyMahi's engineering time stay on the platform itself: Digital Backpack, mentoring, wellbeing."
  }
]

const CustomerStoryPage = () => (
  <CustomerLanding
    customer={CUSTOMER}
    callToAction={{
      headlinePrefix: 'Ready to ship link',
      headlineAccent: 'previews',
      body: 'Extract title, description, and preview image from any URL with a single API call. Cache the response and serve previews straight from your own database, the way MyMahi does.',
      href: '/metadata',
      label: 'Start extracting metadata'
    }}
    thanks={
      <CustomerThanks
        customer={CUSTOMER}
        website={WEBSITE}
        logo={{
          src: '/images/clients/mymahi.com.svg',
          width: '258',
          height: '52'
        }}
        purpose='power link previews across their platform'
      />
    }
  >
    <CustomerHero
      customer={CUSTOMER}
      title='Rich link previews for every Newsfeed post'
      href='/metadata'
      linkLabel='See how to integrate metadata'
    >
      How a learner-focused platform used by schools across New Zealand and
      Australia uses Microlink's Metadata API to turn every shared link into a
      cached, fast-loading preview card.
    </CustomerHero>
    <CustomerAbout
      customer={CUSTOMER}
      website={WEBSITE}
      image={{
        src: '/images/clients/mymahi-web.png',
        alt: 'MyMahi platform',
        width: '2816',
        height: '1920',
        maxWidth: layout.normal
      }}
      title='Supporting learning, wellbeing, and future pathways for students across New Zealand and Australia.'
      quote='Microlink.io is the engine behind our Newsfeed previews. It provides the metadata we need to keep our platform visual and engaging, while giving us the flexibility to store and refresh data for maximum performance.'
      eyebrowSpacing={{ pb: 3, pt: 3 }}
      visitSpacing={{ pt: 2, pb: 0 }}
    >
      <Text as='p' css={theme({ pb: [3, 3, 4, 4] })}>
        MyMahi is a self-management platform for learners. It puts students at
        the centre of their own story with tools for Digital Identity, a Digital
        Backpack to capture learning milestones, mentoring, wellbeing, and
        future pathways planning. The mentor dashboard is the backbone of the
        product, giving teachers a single place to connect with the learners
        they support.
      </Text>
      <Text as='p'>
        The platform is used in schools and centres of learning across New
        Zealand and Australia, and was successfully assessed by Safer
        Technologies 4 Schools (ST4S) in 2024, a national standardised review of
        digital products used by schools across both countries.
      </Text>
    </CustomerAbout>
    <CustomerUsage
      title='Rich link previews for every Newsfeed post'
      spacing={{ pb: 5, pt: 5 }}
    >
      <Text as='p' css={theme({ pt: [3, 3, 4, 4] })}>
        When a teacher or mentor shares a link in the MyMahi Newsfeed, the
        platform calls Microlink's Metadata API to extract the page's title,
        description, and preview image. The result is hydrated into a card
        students recognise instantly, the same kind of preview they'd expect
        from any modern app.
      </Text>
      <FlowDiagram
        accent={ACCENT}
        nodes={[
          { label: 'Newsfeed link', sub: 'Shared by teacher' },
          { label: 'Microlink', sub: 'Scrapes metadata', active: true },
          { label: 'MyMahi database', sub: 'Stores for fast reads' },
          { label: 'Newsfeed preview', sub: 'Rendered to learners' }
        ]}
      />
      <Text as='p'>
        Metadata is stored in MyMahi's database as soon as it's fetched, so
        subsequent renders of the Newsfeed are served straight from their own
        infrastructure. A background job periodically refreshes those records,
        keeping previews current without re-scraping on every read. The whole
        loop runs without anyone on the team maintaining a scraper, a headless
        browser pool, or an unfurl service.
      </Text>
      <Figure>
        <FigureImage
          src='/images/clients/mymahi-preview.png'
          alt='MyMahi using Microlink'
          width='1272'
          height='1150'
          loading='lazy'
          decoding='async'
        />
      </Figure>
    </CustomerUsage>
    <CustomerReasons
      title='Reliable link previews without the maintenance'
      reasons={REASONS}
      spacing={{ pt: 0, pb: 6 }}
    >
      A small team supporting schools across New Zealand and Australia can't
      afford to babysit a metadata scraper. MyMahi reaches for Microlink for
      three reasons.
    </CustomerReasons>
  </CustomerLanding>
)

export const Head = () => (
  <Meta
    title='MyMahi: Rich link previews for every Newsfeed post'
    description="MyMahi powers rich link previews in its Newsfeed with Microlink's Metadata API, caching the results in its own database for fast reads."
    schemaType='WebPage'
  />
)

export default CustomerStoryPage
