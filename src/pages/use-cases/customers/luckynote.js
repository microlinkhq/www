import { theme } from 'theme'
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

const CUSTOMER = getCustomer('luckynote')

const WEBSITE = 'https://luckynote.io'

const REASONS = [
  {
    kicker: 'Speed to ship',
    title: 'Link previews from day one. No metadata pipeline to build.',
    body: 'The chat-style notes feel only works if a pasted URL renders as a real preview, not a string of characters. A single API call returns the title, description, and image Luckynote needs to draw the card. No headless browser, no scraping rules, no infrastructure to keep alive.'
  },
  {
    kicker: 'Web + native',
    title: 'One endpoint behind iOS, Android, and the web.',
    body: "Microlink is a plain HTTP + JSON API, so Luckynote's iOS app, Android app, web app, and Chrome extension all hit the same endpoint. No platform-specific SDK to maintain, no rendering layer per surface. A link saved from an iPhone, a Pixel, or the browser comes back with the same preview, every time."
  },
  {
    kicker: 'Hands-off operations',
    title: "An API the team doesn't have to babysit.",
    body: "Luckynote's engineering time goes into the notes experience, not into operating a rendering pipeline. Microlink's hosted API absorbs the messy edge cases (paywalls, JS-heavy pages, malformed Open Graph tags) so the app gets a clean preview for every URL the user pastes."
  }
]

const CustomerStoryPage = () => (
  <CustomerLanding
    customer={CUSTOMER}
    callToAction={{
      headlinePrefix: 'Ready to ship link',
      headlineAccent: 'previews',
      body: 'Extract titles, descriptions, and images from any URL with a single API call. Drop them straight into your product, the way Luckynote does.',
      href: '/metadata',
      label: 'Start extracting metadata'
    }}
    thanks={
      <CustomerThanks
        customer={CUSTOMER}
        website={WEBSITE}
        logo={{
          src: '/images/clients/luckynote.io.svg',
          width: '129',
          height: '24'
        }}
        purpose='power link previews across their notes app'
      />
    }
  >
    <CustomerHero
      customer={CUSTOMER}
      title='Rich Link Previews in a Chat-Style Note App'
      href='/metadata'
      linkLabel='See how to integrate metadata'
    >
      How a "message yourself" notes app turns every URL into a tappable preview
      card, with Microlink generating the metadata behind every link saved.
    </CustomerHero>
    <CustomerAbout
      customer={CUSTOMER}
      website={WEBSITE}
      image={{
        src: '/images/clients/luckynote-web.png',
        alt: 'Luckynote platform',
        width: '1200',
        height: '818',
        maxWidth: '800px'
      }}
      title='A "message yourself" note-taking app for ideas, links, and tasks across iOS, Android, and Web.'
      quote="Microlink turns messy URLs into beautiful previews instantly. It's the fastest way to add professional polish to our cross-platform app. On top of that, every time I had an idea of additional info that could be fetched, the team responded promptly, and we found a way to integrate it. It feels like the service is also growing with the customers' needs."
    >
      <Text as='p' css={theme({ pb: 4 })}>
        Luckynote is a note-taking app built around a simple idea: you write to
        yourself, like you'd message a friend, and your ideas, links, and tasks
        live in one chat-style interface. It's designed for the kind of saving
        people already do in WhatsApp, Telegram, or the iOS Notes app, except in
        Luckynote those saves stay organized, synced, and easy to find again.
      </Text>
      <Text as='p'>
        The app runs on iOS, Android, and the web, with a Chrome extension that
        drops anything you find online straight into your inbox. The free tier
        includes unlimited folders, sync across all devices, and Lucky Actions
        (the app's smart message handling), and is loved by 6,000+ users at a
        4.6 rating.
      </Text>
    </CustomerAbout>
    <CustomerUsage title='A rich preview behind every link pasted into a note'>
      <Text as='p' css={theme({ pt: [3, 3, 4, 4] })}>
        When a user writes a note that contains a URL, Luckynote calls
        Microlink's Metadata API and gets back the page's title, description,
        and preview image in a single request. That metadata feeds straight into
        the card the user sees right next to the message, so the link arrives
        with context, not just a domain name.
      </Text>
      <FlowDiagram
        accent={ACCENT}
        nodes={[
          { label: 'Note with link', sub: 'URL pasted into chat' },
          { label: 'Luckynote', sub: 'Detects link' },
          { label: 'Microlink', sub: 'Metadata extracted', active: true },
          { label: 'Preview card', sub: 'Rendered inline' }
        ]}
      />
      <Text as='p'>
        What used to be an opaque URL becomes a tappable preview the user can
        scan in a glance. The same Microlink endpoint serves Luckynote's iOS
        app, Android app, web app, and Chrome extension. Microlink works just as
        well from a native HTTP client on Swift or Kotlin as it does from the
        browser, so there's no preview logic to duplicate per platform.
      </Text>
      <Figure>
        <FigureImage
          src='/images/clients/luckynote-preview.png'
          alt='Luckynote using Microlink'
          width='1080'
          height='2201'
          loading='lazy'
          decoding='async'
          css={theme({ maxWidth: '900px', boxShadow: 'none' })}
        />
      </Figure>
    </CustomerUsage>
    <CustomerReasons
      title='A metadata API that ships to web and native, no SDK required'
      reasons={REASONS}
    >
      Building rich previews for every URL in every note shouldn't require an
      in-house rendering pipeline. Luckynote reached for Microlink for three
      reasons.
    </CustomerReasons>
  </CustomerLanding>
)

export const Head = () => (
  <Meta
    title="Luckynote: rich link previews in a 'message yourself' note app"
    description="Luckynote uses Microlink's Metadata API to turn every URL pasted into a note into a tappable preview card on iOS, Android, Web, and the Chrome extension."
    schemaType='WebPage'
  />
)

export default CustomerStoryPage
