import React from 'react'
import styled, { keyframes } from 'styled-components'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import { entryPlanFor } from 'helpers/pro-plans'
import { INDIA_REGION } from 'helpers/region'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { SignupButton } from 'components/patterns/SignupButton'
import Caption from 'components/patterns/Caption/Caption'
import { useCurrencyContext } from 'components/hook/use-currency'
import { CURRENCIES, formatPrice } from 'components/patterns/Plans/shared'
import { trackEvent } from 'helpers/gtag'
import { colors, layout, theme, SECTION_VERTICAL_SPACING } from 'theme'

const CTA_DURATION = 6.2
const CTA_SWEEP_PCT = (1.2 / CTA_DURATION) * 100
const CTA_LEAD_CHARS = 'Start'.split('').map((char, index) => ({
  char,
  id: `${char}${index}`,
  index
}))
const CTA_CHAR_PCT = CTA_SWEEP_PCT / CTA_LEAD_CHARS.length

const ctaCharAnim = index => {
  const on = index * CTA_CHAR_PCT
  const off = on + CTA_CHAR_PCT
  return keyframes`
    0%, ${on}%, ${off}%, 100% { color: inherit; }
    ${on + 0.01}%, ${off - 0.01}% { color: ${colors.secondary}; }
  `
}

const ctaAnims = Array.from({ length: CTA_LEAD_CHARS.length }, (_, i) =>
  ctaCharAnim(i)
)

const CtaChar = styled('span')`
  animation: ${({ $i }) => ctaAnims[$i]} ${CTA_DURATION}s step-end infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const ctaNowAnim = keyframes`
  0%, ${CTA_SWEEP_PCT}% { color: inherit; }
  ${CTA_SWEEP_PCT + 0.01}%, 100% { color: ${colors.secondary}; }
`

const CtaNow = styled('span')`
  animation: ${ctaNowAnim} ${CTA_DURATION}s step-end infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    color: ${colors.secondary};
  }
`

const Cta = () => {
  const [currency, region] = useCurrencyContext()
  const { symbol } = CURRENCIES[currency]
  const planLabel = region === INDIA_REGION ? 'Paid' : 'Pro'
  const startingPrice = formatPrice(entryPlanFor(region).monthlyPrice, currency)
  return (
    <Container
      as='section'
      id='final-cta'
      css={theme({
        alignItems: 'center',
        maxWidth: '100%',
        bg: 'white',
        py: SECTION_VERTICAL_SPACING,
        px: [3, 3, 4, 4]
      })}
    >
      <Flex
        css={theme({
          flexDirection: 'column',
          alignItems: 'center',
          maxWidth: layout.normal,
          textAlign: 'center'
        })}
      >
        <Subhead
          css={theme({
            textAlign: 'center'
          })}
        >
          {CTA_LEAD_CHARS.map(({ char, id, index }) => (
            <CtaChar key={id} $i={index}>
              {char}
            </CtaChar>
          ))}{' '}
          <CtaNow>now</CtaNow>.
        </Subhead>
        <Caption forwardedAs='div' css={theme({ pt: [3, 3, 4, 4] })}>
          Free forever plan, no credit card. {planLabel} plans start at {symbol}
          {startingPrice}/month. Cancel anytime.
        </Caption>
        <Flex
          css={theme({
            pt: [4, 4, 5, 5],
            flexDirection: ['column', 'row', 'row', 'row'],
            gap: [2, 3, 3, 3],
            alignItems: 'center',
            justifyContent: 'center'
          })}
        >
          <SignupButton
            cta='pricing:final-cta'
            data-event-location='Pricing'
            data-event-name='Final CTA · Get started free'
            onClick={() => trackEvent('pricing cta')}
          >
            Get your free API key
          </SignupButton>
        </Flex>
        <Box css={theme({ pt: [3, 3, 4, 4] })}>
          <Text css={theme({ fontSize: 0, color: 'black60' })}>
            Questions?{' '}
            <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link>
          </Text>
        </Box>
      </Flex>
    </Container>
  )
}

export default Cta
