import { breakpoints, shadows, theme } from 'theme'
import React from 'react'
import styled from 'styled-components'
import { Check, X } from 'lucide-react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { withBrandLogos } from 'components/patterns/BrandName'
import { BrandLogos } from 'components/patterns/BrandName/tree'

import ArrowLink from 'components/patterns/ArrowLink'
import {
  ACCENT,
  Eyebrow,
  Section,
  SectionInner
} from 'components/patterns/UseCaseStory'
import { inline } from 'components/patterns/UseCaseStory/landing/inline-links'

import { DELETED_POSTS, NETWORKS } from './networks'

const STATUS_ICON_SIZE = 16

export const spansFullRow = (index, count) =>
  count % 2 === 1 && index === count - 1

const NetworkGrid = styled(Box)`
  display: grid;
  grid-template-columns: 1fr;
  ${theme({ gap: [3, 3, 4, 4], width: '100%' })}

  @media (min-width: ${breakpoints[1]}) {
    grid-template-columns: repeat(2, 1fr);
  }
`

const NetworkCard = styled(Box)`
  ${theme({
    display: 'flex',
    flexDirection: 'column',
    gap: [3, 3, 4, 4],
    bg: 'white',
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    p: [3, 3, 4, 4],
    minWidth: 0
  })}
  box-shadow: ${shadows[1]};

  @media (min-width: ${breakpoints[1]}) {
    grid-column: ${({ $wide }) => ($wide ? '1 / -1' : 'auto')};
  }
`

const TargetGrid = styled(Box)`
  display: grid;
  grid-template-columns: 1fr;
  ${theme({ gap: [3, 3, 4, 4] })}

  @media (min-width: ${breakpoints[1]}) {
    grid-template-columns: ${({ $wide }) => ($wide ? 'repeat(2, 1fr)' : '1fr')};
  }
`

const AccentMark = styled(Box)`
  ${({ $accent }) =>
    theme({ width: '24px', height: '3px', borderRadius: 2, bg: $accent })}
`

const Kind = styled(Text)`
  ${theme({
    fontFamily: 'mono',
    fontSize: 0,
    fontWeight: 'bold',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: 'black60'
  })}
`

const Coverage = ({ icon: Icon, color, label, children }) => (
  <Flex css={theme({ gap: 2, alignItems: 'flex-start' })}>
    <Box css={theme({ color, flexShrink: 0, pt: '4px' })}>
      <Icon
        width={STATUS_ICON_SIZE}
        height={STATUS_ICON_SIZE}
        aria-hidden='true'
      />
    </Box>
    <Text css={theme({ fontSize: 1, lineHeight: 2, color: 'black70' })}>
      <Text as='strong' css={theme({ fontSize: 1, color: 'black' })}>
        {label}:
      </Text>{' '}
      {children}
    </Text>
  </Flex>
)

const Network = ({ network, wide }) => (
  <NetworkCard $wide={wide}>
    <Flex css={theme({ flexDirection: 'column', gap: 2 })}>
      <AccentMark $accent={network.accent} aria-hidden='true' />
      <Text
        as='h3'
        css={theme({
          m: 0,
          color: 'black',
          fontSize: 2,
          fontWeight: 'bold',
          lineHeight: 1
        })}
      >
        {withBrandLogos(network.name)}
      </Text>
    </Flex>
    <TargetGrid $wide={wide}>
      {network.targets.map(({ kind, returns, missing }) => (
        <Flex key={kind} css={theme({ flexDirection: 'column', gap: 2 })}>
          <Kind as='h4' css={theme({ m: 0 })}>
            {kind}
          </Kind>
          <Coverage icon={Check} color='green7' label='Returns'>
            {withBrandLogos(returns)}
          </Coverage>
          <Coverage icon={X} color='red7' label='Not available'>
            {withBrandLogos(missing)}
          </Coverage>
        </Flex>
      ))}
    </TargetGrid>
    <Box css={theme({ mt: 'auto' })}>
      <ArrowLink
        href={network.toolHref}
        css={theme({ color: 'link', fontWeight: 'bold', fontSize: 1 })}
      >
        {withBrandLogos(network.toolLabel)}
      </ArrowLink>
    </Box>
  </NetworkCard>
)

export const SocialMediaCoverage = () => (
  <>
    <Section id='coverage' css={theme({ pt: 0, scrollMarginTop: 4 })}>
      <SectionInner>
        <Eyebrow accent={ACCENT} css={theme({ pb: 2, display: 'block' })}>
          Coverage
        </Eyebrow>
        <Subhead css={theme({ textAlign: 'left' })}>
          What you can read from each network
        </Subhead>
        <BrandLogos>
          <Text as='p' css={theme({ py: [3, 3, 4, 4] })}>
            Every request starts from the URL of one public page: a post, a
            video, a profile or a company page. Instagram, X, TikTok and
            LinkedIn can block automated requests, and an API key, the free one
            included, adds the proxy that retries a request when it detects the
            block. A request returns what that one page shows, so full
            timelines, channel uploads and profile grids are out of scope. On
            LinkedIn, that page includes the latest updates of a company and the
            recent activity of a profile.
          </Text>
        </BrandLogos>
        <NetworkGrid>
          {NETWORKS.map((network, index) => (
            <Network
              key={network.name}
              network={network}
              wide={spansFullRow(index, NETWORKS.length)}
            />
          ))}
        </NetworkGrid>
      </SectionInner>
    </Section>

    <Section css={theme({ pt: 0 })}>
      <SectionInner>
        <Eyebrow accent={ACCENT} css={theme({ pb: 2, display: 'block' })}>
          Good to know
        </Eyebrow>
        <Subhead css={theme({ textAlign: 'left', pb: [3, 3, 4, 4] })}>
          {DELETED_POSTS.title}
        </Subhead>
        <Flex css={theme({ flexDirection: 'column', gap: 4 })}>
          {DELETED_POSTS.paragraphs.map(paragraph => (
            <Text as='p' key={paragraph}>
              {inline(paragraph)}
            </Text>
          ))}
        </Flex>
      </SectionInner>
    </Section>
  </>
)
