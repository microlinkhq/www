import React from 'react'

import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { useCurrencyContext } from 'components/hook/use-currency'
import { INDIA_PLAN, PLANS } from 'helpers/pro-plans'
import { INDIA_REGION } from 'helpers/region'
import { theme } from 'theme'

import EnterprisePlanCard from './EnterprisePlanCard'
import FreePlanCard from './FreePlanCard'
import PaidPlanCard from './PaidPlanCard'
import PlansFooter from './PlansFooter'

export const paidPlansFor = region =>
  region === INDIA_REGION ? [INDIA_PLAN, ...PLANS] : PLANS

const Plans = ({ footer = 'none', nameAs = 'h3' }) => {
  const [, region] = useCurrencyContext()

  return (
    <Container
      as='section'
      id='pricing-plans'
      css={theme({
        alignItems: 'center',
        maxWidth: '100%',
        py: [4, 4, 5, 5],
        px: [3, 3, 4, 4]
      })}
    >
      <Flex
        css={theme({
          flexDirection: ['column', 'column', 'column', 'row'],
          alignItems: ['stretch', 'stretch', 'center', 'stretch'],
          justifyContent: 'center',
          gap: 4,
          width: '100%'
        })}
      >
        <FreePlanCard nameAs={nameAs} />
        <PaidPlanCard plans={paidPlansFor(region)} nameAs={nameAs} />
        <EnterprisePlanCard nameAs={nameAs} />
      </Flex>

      {footer !== 'none' && <PlansFooter footer={footer} />}
    </Container>
  )
}

export default Plans
