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

const CUSTOMER = getCustomer('techtailors')

const WEBSITE = 'https://techtailors.agency'

const REASONS = [
  {
    kicker: 'Engagement',
    title: 'A link that reads as a card gets opened.',
    body: 'A bare URL gives a visitor nothing to go on. A preview with the page title, description, and image tells them what is on the other side, and that is the engagement lift the TechTailors team saw on its own site and on the client sites it designs.'
  },
  {
    kicker: 'Reusable across clients',
    title: 'One integration, every site the agency ships.',
    body: 'TechTailors builds on Astro and Cloudflare and manages every site it launches. Microlink is a plain HTTPS call that returns normalized metadata for any URL, so the same preview works on the agency site and on each client build without a scraper or a rendering pipeline per project.'
  },
  {
    kicker: 'Hands-off operations',
    title: 'Previews that keep working after launch.',
    body: 'Every TechTailors plan includes lifetime maintenance, so a feature that needs babysitting costs the agency. Microlink handles the moving parts behind a preview, from JS-heavy pages to broken Open Graph tags, and returns a clean result the site can render.'
  }
]

const CustomerStoryPage = () => (
  <CustomerLanding
    customer={CUSTOMER}
    callToAction={{
      headlinePrefix: 'Ready to add link',
      headlineAccent: 'previews',
      body: 'Turn any URL into a preview card with one HTTPS call: title, description, image, logo, and brand palette, rendered in your own markup, the way TechTailors does across its client sites.',
      href: '/link-preview',
      label: 'Start building link previews'
    }}
    thanks={
      <CustomerThanks
        customer={CUSTOMER}
        website={WEBSITE}
        logo={{
          src: '/images/clients/gettechtailored.com.svg',
          width: '256',
          height: '32'
        }}
        purpose='power link previews across their site and client builds'
        textStyle={{ fontSize: [0, 1] }}
      />
    }
  >
    <CustomerHero
      customer={CUSTOMER}
      title='Link Previews That Boost Engagement on Agency-Built Sites'
      href='/link-preview'
      linkLabel='See how to integrate link previews'
    >
      How a web agency that hand-codes sites on Astro and Cloudflare adds link
      previews to its own site and to the client sites it designs, with
      Microlink serving the preview behind every link.
    </CustomerHero>
    <CustomerAbout
      customer={CUSTOMER}
      website={WEBSITE}
      image={{
        src: '/images/clients/techtailors-web.jpg',
        alt: 'TechTailors website',
        width: '1200',
        height: '818',
        maxWidth: '800px'
      }}
      title='A small web agency building fast, accessible, SEO-ready websites on Astro and Cloudflare.'
      quote="Microlink's link preview service is extremely helpful for boosting client engagement on our site and other client sites we design for. It's a subtle, but very engaging and great feature."
    >
      <Text as='p' css={theme({ pb: 4 })}>
        TechTailors is a Chattanooga-based web agency that hand-codes websites
        for businesses that take their website seriously, from launch-ready
        landing pages to enterprise-grade platforms. Every build runs on Astro
        and Cloudflare, ships on accounts in the client's name, and comes with
        transparent monthly pricing, unlimited edits, and lifetime maintenance.
      </Text>
      <Text as='p'>
        The team is intentionally small: clients know everyone by name, and
        founder Mac Goldman brings a decade across marketing analysis, data, and
        software engineering to every project. Alongside design and development,
        TechTailors offers SEO, analytics, blogging, brand design, CRO testing,
        and custom integrations, so the sites it ships keep working long after
        launch.
      </Text>
    </CustomerAbout>
    <CustomerUsage title='One link preview service behind the agency site and its client builds'>
      <Text as='p' css={theme({ pt: [3, 3, 4, 4] })}>
        When a TechTailors site links out, Microlink turns the plain URL into a
        preview with the destination's title, description, and image. The agency
        runs it on techtailors.agency and on the client sites it designs, so a
        link reads as a card a visitor wants to open rather than a bare line of
        text.
      </Text>
      <FlowDiagram
        accent={ACCENT}
        nodes={[
          { label: 'Link on the page', sub: 'Agency or client site' },
          { label: 'Microlink', sub: 'Link preview fetched', active: true },
          { label: 'Preview card', sub: 'Title, description, image' },
          { label: 'Visitor clicks through', sub: 'More engagement' }
        ]}
      />
      <Text as='p'>
        The same Microlink service covers the agency's own site and every client
        site it designs, so a preview looks and behaves the same from one build
        to the next. In Mac Goldman's words, it is a subtle feature, but a very
        engaging one.
      </Text>
    </CustomerUsage>
    <CustomerReasons
      title='A link preview API an agency can reuse on every build'
      reasons={REASONS}
    >
      An agency that ships many sites needs features that work the same on each
      one without adding maintenance. TechTailors reached for Microlink for
      three reasons.
    </CustomerReasons>
  </CustomerLanding>
)

export const Head = () => (
  <Meta
    title='TechTailors: link previews on agency-built client sites'
    description="TechTailors uses Microlink's link preview service on its own site and the client sites it designs, turning plain links into engaging preview cards."
    schemaType='WebPage'
  />
)

export default CustomerStoryPage
