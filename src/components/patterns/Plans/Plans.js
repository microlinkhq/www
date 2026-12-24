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
import PaidPlanIncludes from './PaidPlanIncludes'
import PlansFooter from './PlansFooter'
import { PLAN_CARD_MAX_WIDTH } from './shared'

const FEATURED_PLAN = PLANS.find(plan => plan.id === 'pro')

const PLAN_ROW_MAX_WIDTH = '1280px'
const MAX_CARDS_IN_A_ROW = 5
const THREE_PER_ROW = 'calc(33.333% - 11px)'

export const paidPlansFor = region =>
  region === INDIA_REGION ? [INDIA_PLAN, ...PLANS] : PLANS

const singleRowWidth = count =>
  `calc(${(100 / count).toFixed(3)}% - ${Math.ceil(
    (16 * (count - 1)) / count
  )}px)`

export const paidCardWidth = count => [
  '100%',
  'calc(50% - 8px)',
  THREE_PER_ROW,
  count > MAX_CARDS_IN_A_ROW ? THREE_PER_ROW : singleRowWidth(count)
]

const Plans = ({ footer = 'none', nameAs = 'h3' }) => {
  const [, region] = useCurrencyContext()
  const paidPlans = paidPlansFor(region)
  const width = paidCardWidth(paidPlans.length)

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
          flexWrap: 'wrap',
          alignItems: 'stretch',
          justifyContent: 'center',
          gap: 3,
          width: '100%',
          maxWidth: [PLAN_CARD_MAX_WIDTH, '100%', '100%', PLAN_ROW_MAX_WIDTH]
        })}
      >
        {paidPlans.map(plan => (
          <Flex
            key={plan.id}
            css={theme({ width, maxWidth: PLAN_CARD_MAX_WIDTH })}
          >
            <PaidPlanCard
              plan={plan}
              nameAs={nameAs}
              featured={plan === FEATURED_PLAN}
            />
          </Flex>
        ))}
      </Flex>
      <PaidPlanIncludes />
      <Flex
        css={theme({
          flexDirection: ['column', 'column', 'row', 'row'],
          alignItems: ['center', 'center', 'stretch', 'stretch'],
          justifyContent: 'center',
          gap: 4,
          pt: [4, 4, 5, 5],
          width: '100%'
        })}
      >
        <FreePlanCard nameAs={nameAs} />
        <EnterprisePlanCard nameAs={nameAs} />
      </Flex>

      {footer !== 'none' && <PlansFooter footer={footer} />}
    </Container>
  )
}

export default Plans
