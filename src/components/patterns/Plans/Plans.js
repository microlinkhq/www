import React, { useState } from 'react'

import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import { useBreakpoint } from 'components/hook/use-breakpoint'
import { useCurrencyContext } from 'components/hook/use-currency'
import { INDIA_PLAN } from 'helpers/pro-plans'
import { INDIA_REGION } from 'helpers/region'
import { theme } from 'theme'

import EnterprisePlanCard from './EnterprisePlanCard'
import FreePlanCard from './FreePlanCard'
import IndiaPlanCard, { INDIA_PLAN_TAB } from './IndiaPlanCard'
import PlansFooter from './PlansFooter'
import ProPlanCard from './ProPlanCard'
import { PLAN_CARD_MAX_WIDTH, planPanelId, planTabId } from './shared'

const PLAN_TABS = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
  { value: 'enterprise', label: 'Business & Enterprise' }
]

const INDIA_TAB = { value: INDIA_PLAN_TAB, label: INDIA_PLAN.name }

const planTabsFor = region =>
  region === INDIA_REGION
    ? [PLAN_TABS[0], INDIA_TAB, ...PLAN_TABS.slice(1)]
    : PLAN_TABS

const DEFAULT_PLAN_TAB = 'pro'

const PLAN_TABS_DISPLAY = ['flex', 'flex', 'none', 'none']

export const cardRowFor = isIndia => ({
  flexDirection: ['column', 'column', isIndia ? 'column' : 'row', 'row'],
  alignItems: [
    'stretch',
    'stretch',
    isIndia ? 'stretch' : 'flex-start',
    'flex-start'
  ],
  justifyContent: 'center',
  gap: [4, 4, 3, 4],
  width: ['100%', '100%', isIndia ? PLAN_CARD_MAX_WIDTH : '100%', '100%']
})

const Plans = ({ footer = 'none', nameAs = 'h3' }) => {
  const [activePlan, setActivePlan] = useState(DEFAULT_PLAN_TAB)
  const tabbed = PLAN_TABS_DISPLAY[useBreakpoint()] !== 'none'
  const [, region] = useCurrencyContext()
  const isIndia = region === INDIA_REGION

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
          display: PLAN_TABS_DISPLAY,
          justifyContent: 'center',
          pb: 4,
          width: '100%'
        })}
      >
        <SegmentedTabs
          label='Pricing plans'
          options={planTabsFor(region)}
          value={activePlan}
          onChange={setActivePlan}
          tabId={planTabId}
          panelId={planPanelId}
        />
      </Flex>
      <Flex css={theme(cardRowFor(isIndia))}>
        <FreePlanCard activePlan={activePlan} nameAs={nameAs} tabbed={tabbed} />
        {isIndia && (
          <IndiaPlanCard
            activePlan={activePlan}
            nameAs={nameAs}
            tabbed={tabbed}
          />
        )}
        <ProPlanCard activePlan={activePlan} nameAs={nameAs} tabbed={tabbed} />
        <EnterprisePlanCard
          activePlan={activePlan}
          nameAs={nameAs}
          tabbed={tabbed}
        />
      </Flex>

      {footer !== 'none' && <PlansFooter footer={footer} />}
    </Container>
  )
}

export default Plans
