import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'
import { Globe, Code, Clipboard } from 'lucide-react'

import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import Caption from 'components/patterns/Caption/Caption'
import { withBrandLogosTree } from 'components/patterns/BrandName/tree'
import Faq from 'components/patterns/Faq/Faq'
import Features from 'components/patterns/Features/Features'
import Layout from 'components/patterns/Layout'

import { StepCard, SectionIcon } from 'components/pages/screenshot'
import { EmbedTool } from 'components/pages/embed-url'
import WhyChoose from './WhyChoose'
import { embedRobots } from './indexable'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const DEFAULT_HOW_IT_WORKS_ICONS = [Globe, Code, Clipboard]

const Hero = ({ title, subtitle }) => (
  <Flex
    as='section'
    id='hero'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      pt: [1],
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <Heading
      css={theme({
        px: [3, 3],
        maxWidth: layout.large
      })}
    >
      {withBrandLogosTree(title)}
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [2, 2, 3, 3],
        px: 3,
        maxWidth: layout.large
      })}
    >
      {withBrandLogosTree(subtitle)}
    </Caption>
  </Flex>
)

const HowItWorksSection = ({ heading, steps }) => (
  <Container
    as='section'
    id='how-it-works'
    css={theme({
      alignItems: 'center',
      width: '100%',
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [3, 3, 4, 4],
        px: 3,
        maxWidth: layout.large
      })}
    >
      {withBrandLogosTree(heading)}
    </Caption>
    <Flex
      css={theme({
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: [2, 2, 3, 4],
        pt: [2, 2, 3, 3]
      })}
    >
      {steps.map(({ title, description }, i) => {
        const Icon = DEFAULT_HOW_IT_WORKS_ICONS[i] || Code
        return (
          <StepCard key={title} css={theme({ px: 1, py: [3, 3, 4, 4] })}>
            <SectionIcon icon={Icon} />
            <Caps
              as='h3'
              css={theme({ fontWeight: 'regular', pb: 2, fontSize: 1 })}
            >
              {withBrandLogosTree(title)}
            </Caps>
            <Text css={theme({ fontSize: 1, color: 'black60', lineHeight: 2 })}>
              {withBrandLogosTree(description)}
            </Text>
          </StepCard>
        )
      })}
    </Flex>
  </Container>
)

export const FaqSection = ({ questions }) => (
  <Faq
    title='FAQ'
    css={theme({
      fontSize: [1, 1, 1, 1],
      py: SECTION_VERTICAL_SPACING
    })}
    questions={questions.map(({ question, answer }) => ({
      question,
      answer: (
        <>
          <div>{answer}</div>
        </>
      )
    }))}
  />
)

// Breadcrumb trail (Home › Tools › Embed URL › Provider) shared by every
// embed-url subtool page so the BreadcrumbList schema stays consistent.
export const embedBreadcrumb = ({ name, slug }) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: 'https://microlink.io'
    },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'Tools',
      item: 'https://microlink.io/tools'
    },
    {
      '@type': 'ListItem',
      position: 3,
      name: 'Embed URL',
      item: 'https://microlink.io/tools/embed-url'
    },
    {
      '@type': 'ListItem',
      position: 4,
      name,
      item: `https://microlink.io/tools/embed-url/${slug}`
    }
  ]
})

const RelatedLinks = ({ links }) => {
  if (!links || links.length === 0) return null
  return (
    <Container
      as='section'
      id='related-tools'
      css={theme({ alignItems: 'center', py: SECTION_VERTICAL_SPACING })}
    >
      <Flex
        css={theme({
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 2,
          fontSize: 1,
          color: 'black60'
        })}
      >
        <Text css={theme({ fontWeight: 'bold', color: 'black80' })}>
          Related tools:
        </Text>
        {links.map(({ href, label }, i) => (
          <React.Fragment key={href}>
            {i > 0 && <Text css={theme({ color: 'black30' })}>·</Text>}
            <Link href={href}>{label}</Link>
          </React.Fragment>
        ))}
      </Flex>
    </Container>
  )
}

export const providerHead = ({
  name,
  slug,
  metaTitle,
  metaDescription,
  keywords,
  faq
}) => (
  <Meta
    title={metaTitle}
    noSuffix
    description={metaDescription}
    image='https://cdn.microlink.io/logo/banner.jpeg'
    robots={embedRobots(slug)}
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': `https://microlink.io/tools/embed-url/${slug}`,
        name: metaTitle.split(': ')[0],
        description: metaDescription,
        url: `https://microlink.io/tools/embed-url/${slug}`,
        image: 'https://cdn.microlink.io/logo/banner.jpeg',
        applicationCategory: ['DeveloperApplication', 'UtilitiesApplication'],
        keywords,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: `Free tier with ${KEYLESS_REQUESTS_PER_DAY} requests per day`
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faq.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer }
        }))
      },
      embedBreadcrumb({ name: name || metaTitle.split(': ')[0], slug })
    ]}
  />
)

export const ProviderSubtool = ({
  name,
  slug,
  color,
  exampleUrl,
  heroTitle,
  heroSubtitle,
  howItWorksHeading,
  howItWorksSteps,
  explanationHeading,
  reasons,
  features,
  faq,
  relatedLinks,
  children
}) => (
  <Layout>
    <Hero title={heroTitle} subtitle={heroSubtitle} />
    <EmbedTool initialUrl={exampleUrl} provider={slug} />
    <HowItWorksSection heading={howItWorksHeading} steps={howItWorksSteps} />
    <WhyChoose
      heading={explanationHeading}
      reasons={reasons}
      accentColor={color}
    />
    <Features
      css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
      title={
        <Subhead css={{ width: '100%', textAlign: 'left' }}>
          {name} Embed{' '}
          <span
            css={{
              display: 'block',
              color,
              width: '100%',
              textAlign: 'left'
            }}
          >
            with one click.
          </span>
        </Subhead>
      }
      caption={
        <>
          Powered by the <Link href='/embed'>Microlink Embed API</Link>, the
          same infrastructure handling embeds at scale.
        </>
      }
      features={features}
    />
    {children}
    <FaqSection questions={faq} />
    <RelatedLinks links={relatedLinks} />
  </Layout>
)
