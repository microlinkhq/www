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

const CUSTOMER = getCustomer('handinger')

const WEBSITE = 'https://handinger.com'

const REASONS = [
  {
    kicker: 'LLM-ready results',
    title: 'Structured JSON an agent can reason over.',
    body: "Agents don't want raw HTML. They want clean, structured data they can drop straight into context. Microlink returns normalized JSON for every query, so a Handinger agent goes from search to answer without a parsing layer in between."
  },
  {
    kicker: 'One API, many surfaces',
    title: 'Search, Maps, news, images: one client.',
    body: "An agent's next task is unpredictable: today it's a competitor search, tomorrow it's checking businesses on Google Maps. Microlink covers ten Google surfaces through one client with the same request shape, so every new agent capability is a parameter change, not a new integration."
  },
  {
    kicker: 'Hands-off operations',
    title: 'No scraping pipeline to babysit.',
    body: 'Google changes constantly, and keeping scrapers alive is a full-time job. Microlink absorbs the moving parts (rendering, proxies, retries) so the Handinger team spends its time on agents, not on keeping search infrastructure running.'
  }
]

const CustomerStoryPage = () => (
  <CustomerLanding
    customer={CUSTOMER}
    callToAction={{
      headlinePrefix: 'Ready to give your agents',
      headlineAccent: 'Google search',
      body: "Scrape Google search, Maps, news, and more through one unified API: structured, LLM-ready results your product can act on, the way Handinger's agents do.",
      href: '/search',
      label: 'Start scraping Google'
    }}
    thanks={
      <CustomerThanks
        customer={CUSTOMER}
        website={WEBSITE}
        logo={{
          src: '/images/clients/handinger.com.png',
          width: '178',
          height: '32'
        }}
        purpose='power web search across their agents'
        textStyle={{ fontSize: [0, 1] }}
      />
    }
  >
    <CustomerHero
      customer={CUSTOMER}
      title='Real-Time Google Search for AI Agents'
      href='/search'
      linkLabel='See how to integrate Google search'
    >
      How an AI-agent platform gives every agent live access to the web, with
      Microlink answering the Google searches, Maps lookups, and more behind
      each task.
    </CustomerHero>
    <CustomerAbout
      customer={CUSTOMER}
      website={WEBSITE}
      image={{
        src: '/images/clients/handinger-web.png',
        alt: 'Handinger platform',
        width: '1200',
        height: '750',
        maxWidth: '800px'
      }}
      title='AI agents for your company, built from plain-English instructions.'
      quote='We are using Microlink to power Handinger agents. Thanks to Microlink, our agents can search the web, use Google Maps, and more.'
    >
      <Text as='p' css={theme({ pb: 4 })}>
        Handinger lets teams build AI agents the way they'd brief a new hire:
        describe the job in plain English, connect the tools the team already
        uses, and let the agent run. Sales, marketing, and finance teams use it
        to automate the work they repeat every day: prospect research, lead
        enrichment, competitor monitoring, document extraction.
      </Text>
      <Text as='p'>
        Every agent ships with a practical toolbox: web search, web fetch,
        browser automation, file handling, image processing, email, and a
        scheduler for recurring runs. All of it is wrapped in a playful
        dog-themed personality: you brief a loyal pixel-art pup, and it goes and
        fetches.
      </Text>
    </CustomerAbout>
    <CustomerUsage title='Live Google results behind every agent task'>
      <Text as='p' css={theme({ pt: [3, 3, 4, 4] })}>
        When a Handinger agent needs the web (searching for competitors,
        checking a business on Google Maps, pulling fresh results for a research
        task), it calls Microlink under the hood. Microlink Search turns those
        queries into structured, LLM-ready JSON, so the agent gets back data it
        can reason over instead of raw HTML it has to fight with.
      </Text>
      <FlowDiagram
        accent={ACCENT}
        nodes={[
          { label: 'Task in plain English', sub: 'User briefs the agent' },
          { label: 'Handinger agent', sub: 'Picks its web tools' },
          { label: 'Microlink', sub: 'Google search + Maps', active: true },
          { label: 'Structured results', sub: 'Agent reasons and replies' }
        ]}
      />
      <Text as='p'>
        The screenshot below shows a real run: asked to find competitors, the
        agent loads its web-tasks skill, reads a landing page, and fires
        targeted searches through Microlink, then turns the results into a
        comparison its user can act on. And search is one surface among many:
        the same API covers news, images, Maps, shopping, and more, so the
        agents' reach grows without Handinger adding a single scraper.
      </Text>
      <Figure>
        <FigureImage
          src='/images/clients/handinger-preview.png'
          alt='Handinger agent using Microlink'
          width='1294'
          height='1164'
          loading='lazy'
          decoding='async'
          css={theme({ maxWidth: '800px' })}
        />
      </Figure>
    </CustomerUsage>
    <CustomerReasons
      title='Search infrastructure that agents can trust'
      reasons={REASONS}
    >
      Giving autonomous agents live access to Google is a hard infrastructure
      problem: rendering, rate limits, parsing. Handinger reached for Microlink
      for three reasons.
    </CustomerReasons>
  </CustomerLanding>
)

export const Head = () => (
  <Meta
    title='Handinger: real-time Google search for AI agents'
    description="Handinger's AI agents search the web and use Google Maps through Microlink Search: live, structured results powering every agent task."
    schemaType='WebPage'
  />
)

export default CustomerStoryPage
