import { layout, theme } from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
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

const CUSTOMER = getCustomer('r-advertising')

const WEBSITE = 'https://r-advertising.com'

const PreviewWrapper = styled(Box)`
  ${theme({
    position: 'relative',
    width: '100%',
    maxWidth: '400px',
    mx: 'auto'
  })}
`

const PreviewOverlayImage = styled(FigureImage)`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  transition: opacity 0.6s ease-in-out;
  opacity: ${props => (props.$active ? 1 : 0)};
`

const PreviewCarousel = () => {
  const [showSecond, setShowSecond] = React.useState(false)

  React.useEffect(() => {
    const id = setInterval(() => {
      setShowSecond(prev => !prev)
    }, 3000)
    return () => clearInterval(id)
  }, [])

  return (
    <PreviewWrapper>
      <FigureImage
        src='/images/clients/r-advertising-preview-1.png'
        alt='R-Advertising prospect deck'
        loading='lazy'
        decoding='async'
      />
      <PreviewOverlayImage
        src='/images/clients/r-advertising-preview-2.png'
        alt='R-Advertising prospect deck swiping'
        loading='lazy'
        decoding='async'
        $active={showSecond}
      />
    </PreviewWrapper>
  )
}

const REASONS = [
  {
    kicker: 'Speed to ship',
    title: 'From idea to swipe deck without a rendering pipeline.',
    body: "The prospecting tool exists because the screenshot work didn't have to be built from scratch. A single API call returns a website's screenshot in a format the swipe deck can drop straight onto a card. No headless browsers to operate, no queue, no infrastructure for the team to maintain."
  },
  {
    kicker: 'Visual fidelity',
    title: 'What the salesperson sees is what a customer sees.',
    body: 'The whole premise of the swipe deck is judging a prospect at a glance, so the screenshot has to look like a real visit to the site. Microlink renders the page with the layout, fonts, and imagery a normal browser would, which is what makes "right or left" a meaningful decision instead of a guess from a URL.'
  },
  {
    kicker: 'Internal-tool fit',
    title: 'Right-sized for an internal use case.',
    body: "This isn't a customer-facing product. It's a tool the sales team uses every day. Microlink's hosted API and simple integration mean the agency can run it as a small line in their internal stack without operating any rendering infrastructure of their own."
  }
]

const CustomerStoryPage = () => (
  <CustomerLanding
    customer={CUSTOMER}
    callToAction={{
      headlinePrefix: 'Ready to ship',
      headlineAccent: 'screenshots',
      body: 'Capture pixel-accurate screenshots of any URL with a single API call. Drop them straight into an internal tool, the way R-Advertising does.',
      href: '/screenshot',
      label: 'Start capturing screenshots'
    }}
    thanks={
      <CustomerThanks
        customer={CUSTOMER}
        website={WEBSITE}
        logo={{
          src: '/images/clients/r-advertising.com.png',
          width: '300',
          height: '300',
          displayHeight: '96px'
        }}
        purpose='power the screenshots in their internal sales prospecting tool'
      />
    }
  >
    <CustomerHero
      customer={CUSTOMER}
      title='Sales prospecting as a Tinder-style swipe deck'
      href='/screenshot'
      linkLabel='See how to integrate screenshots'
    >
      How a performance-marketing agency built an internal tool that turns every
      prospect into a swipeable card, with Microlink generating the website
      screenshot behind every "right" or "left" decision.
    </CustomerHero>
    <CustomerAbout
      customer={CUSTOMER}
      website={WEBSITE}
      image={{
        src: '/images/clients/r-advertising-web.png',
        alt: 'R-Advertising platform',
        width: '2816',
        height: '1920',
        maxWidth: layout.normal
      }}
      title='Performance marketing across email, programmatic, data, outdoor, and influence. Since 2006.'
      quote="Microlink's screenshot API allowed us to create an engaging, swipe-based interface for our sales team to qualify prospects at a glance. It's transformed our internal workflow."
      quoteMaxWidth={layout.small}
      eyebrowSpacing={{ pb: 3, pt: 3 }}
    >
      <Text as='p' css={theme({ pb: [3, 3, 4, 4] })}>
        R-Advertising is a performance-driven digital marketing agency that has
        been activating multi-channel campaigns for brands since 2006. Their
        teams design and run acquisition, traffic, visibility, and
        lead-generation programs across email and SMS, programmatic advertising,
        data, outdoor media, and influence, orchestrated together rather than
        treated as silos.
      </Text>
      <Text as='p'>
        The agency supported 60 clients in 2024 across e-commerce, retail,
        travel, and enterprise (including Air France, Crédit Agricole,
        Printemps, Showroom Privé, and French Bee) and operates a proprietary
        database of more than 20 million qualified profiles that feeds the
        targeting layer of every campaign.
      </Text>
    </CustomerAbout>
    <CustomerUsage
      title='A Tinder-style swipe deck for sales prospecting'
      spacing={{ pb: 5 }}
    >
      <Text as='p' css={theme({ pt: [3, 3, 4, 4] })}>
        R-Advertising's sales team works through long lists of candidate
        prospects every week. To make that work feel less like a spreadsheet and
        more like the apps the team actually uses, the agency built an internal
        tool that turns each prospect into a card the salesperson can swipe
        right or left, exactly like Tinder. The card shows what the prospect's
        website actually looks like.
      </Text>
      <FlowDiagram
        accent={ACCENT}
        nodes={[
          { label: 'Prospect list', sub: 'Domains to evaluate' },
          { label: 'Microlink', sub: 'Screenshot generated', active: true },
          { label: 'Swipe card', sub: 'Card with site preview' },
          { label: 'Salesperson', sub: 'Right or left swipe' }
        ]}
      />
      <Text as='p'>
        Microlink generates the screenshot for every prospect on demand,
        rendered the way a real visitor would see the site. The salesperson can
        decide in a fraction of a second whether the company looks like a fit
        and is worth contacting, or swipe past. What used to be a list of opaque
        domain names becomes a visual queue the team can move through quickly.
      </Text>
      <Figure css={theme({ pb: 0 })}>
        <PreviewCarousel />
      </Figure>
    </CustomerUsage>
    <CustomerReasons
      title='A screenshot API that fits behind an internal tool'
      reasons={REASONS}
    >
      Building an internal tool isn't where R-Advertising's engineering time
      should go on rendering pipelines and browser pools. They reached for
      Microlink for three reasons.
    </CustomerReasons>
  </CustomerLanding>
)

export const Head = () => (
  <Meta
    title='R-Advertising: Tinder-style sales prospecting'
    description="R-Advertising's sales team picks prospects on a swipe deck of website screenshots, generated on demand by Microlink, instead of staring at a spreadsheet of URLs."
    schemaType='WebPage'
  />
)

export default CustomerStoryPage
