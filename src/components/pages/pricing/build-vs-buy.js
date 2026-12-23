import React from 'react'
import styled from 'styled-components'
import { Check as CheckIcon, X as XIcon } from 'lucide-react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import LucideIcon from 'components/icons/Lucide'
import Caption from 'components/patterns/Caption/Caption'
import { CDN_EDGES } from 'helpers/cdn-edges'
import {
  borders,
  colors,
  gradient,
  layout,
  theme,
  SECTION_VERTICAL_SPACING
} from 'theme'

const BUILD_BULLETS = [
  'Spin up Chromium clusters and babysit browser pools.',
  '$200–$800 / month minimum on infra (browsers are RAM-hungry).',
  '~2 weeks to a working v1, then ~4 hrs / month maintenance.',
  'Build retries, caching, proxies, and adblock from scratch.',
  'Wake up at 3 a.m. when the cluster goes down.'
]

const BUY_BULLETS = [
  'One HTTP call. No SDK to install, no daemon to run.',
  'Start at €0. Pay only for the volume you actually use.',
  'Zero ops: cache, proxies, adblock, retries baked in.',
  `${CDN_EDGES} edge nodes, 99.9% SLA on paid plans, isolated browsers per request.`,
  'Spend engineering time on your product, not on Chromium.'
]

const BvbCard = styled(Flex)`
  ${theme({
    flexDirection: 'column',
    flex: 1,
    minWidth: 0,
    borderRadius: 3,
    px: [3, 3, 4, 4],
    py: [4, 4, 5, 5],
    bg: 'white'
  })}
  border: ${borders[1]};
`

const BuildCard = styled(BvbCard)`
  ${theme({ bg: 'black05' })}
  border-color: ${colors.black10};
`

const BuyCard = styled(BvbCard)`
  border: 2px solid transparent;
  background: linear-gradient(${colors.white}, ${colors.white}) padding-box,
    ${gradient} border-box;
`

const BvbBullet = ({ children, kind }) => (
  <Flex css={theme({ alignItems: 'flex-start', gap: 2, pt: [2, 2, 3, 3] })}>
    <LucideIcon
      css={theme({
        flexShrink: 0,
        mt: '3px',
        color: kind === 'buy' ? 'secondary' : 'black40'
      })}
      icon={kind === 'buy' ? CheckIcon : XIcon}
      size='16px'
    />
    <Text
      as='span'
      css={theme({
        fontSize: [1, 1, '15px', '15px'],
        color: kind === 'buy' ? 'black' : 'black70',
        lineHeight: 2
      })}
    >
      {children}
    </Text>
  </Flex>
)

const BuildVsBuy = () => (
  <Container
    as='section'
    id='build-vs-buy'
    css={theme({
      bg: 'white',
      maxWidth: '100%',
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 4, 4],
      alignItems: 'center'
    })}
  >
    <Box
      css={theme({
        textAlign: 'center',
        maxWidth: layout.normal,
        pb: [4, 4, 5, 5]
      })}
    >
      <Subhead>
        Build it, or just{' '}
        <span css={theme({ color: 'secondary' })}>call it</span>.
      </Subhead>
      <Caption forwardedAs='div' css={theme({ pt: [3, 3, 4, 4] })}>
        We&apos;ve been running headless browsers in production since 2017. So
        you don&apos;t have to.
      </Caption>
    </Box>
    <Flex
      css={theme({
        width: '100%',
        maxWidth: layout.large,
        flexDirection: ['column', 'column', 'row', 'row'],
        alignItems: 'stretch',
        gap: [3, 3, 4, 4]
      })}
    >
      <BuildCard>
        <Text
          as='span'
          css={theme({
            fontSize: 0,
            fontWeight: 'bold',
            letterSpacing: 2,
            color: 'black60',
            textTransform: 'uppercase'
          })}
        >
          Run it yourself
        </Text>
        <Text
          css={theme({
            pt: 2,
            fontSize: ['22px', '22px', '26px', '26px'],
            fontWeight: 'bold',
            color: 'black',
            lineHeight: 1
          })}
        >
          The DIY tax.
        </Text>
        <Box css={theme({ pt: [3, 3, 4, 4], flex: 1 })}>
          {BUILD_BULLETS.map(b => (
            <BvbBullet key={b} kind='build'>
              {b}
            </BvbBullet>
          ))}
        </Box>
      </BuildCard>
      <BuyCard>
        <Text
          as='span'
          css={theme({
            fontSize: 0,
            fontWeight: 'bold',
            letterSpacing: 2,
            color: 'secondary',
            textTransform: 'uppercase'
          })}
        >
          Use Microlink
        </Text>
        <Text
          css={theme({
            pt: 2,
            fontSize: ['22px', '22px', '26px', '26px'],
            fontWeight: 'bold',
            color: 'black',
            lineHeight: 1
          })}
        >
          Headless browsers, as a service.
        </Text>
        <Box css={theme({ pt: [3, 3, 4, 4], flex: 1 })}>
          {BUY_BULLETS.map(b => (
            <BvbBullet key={b} kind='buy'>
              {b}
            </BvbBullet>
          ))}
        </Box>
      </BuyCard>
    </Flex>
  </Container>
)

export default BuildVsBuy
