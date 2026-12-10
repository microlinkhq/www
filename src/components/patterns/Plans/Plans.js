import React, { useState } from 'react'

import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import { theme } from 'theme'

import EnterprisePlanCard from './EnterprisePlanCard'
import FreePlanCard from './FreePlanCard'
import PlansFooter from './PlansFooter'
import ProPlanCard from './ProPlanCard'

const PLAN_TABS = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
  { value: 'enterprise', label: 'Business & Enterprise' }
]

const planTabId = plan => `plan-tab-${plan}`

const planPanelId = plan => `panel-${plan}`

const DEFAULT_PLAN_TAB = 'pro'

const Plans = ({ footer = 'none', nameAs = 'h3' }) => {
  const [activePlan, setActivePlan] = useState(DEFAULT_PLAN_TAB)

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
          display: ['flex', 'flex', 'none', 'none'],
          justifyContent: 'center',
          pb: 4,
          width: '100%'
        })}
      >
        <SegmentedTabs
          label='Pricing plans'
          options={PLAN_TABS}
          value={activePlan}
          onChange={setActivePlan}
          tabId={planTabId}
          panelId={planPanelId}
        />
      </Flex>
      <Flex
        css={theme({
          flexDirection: ['column', 'column', 'row', 'row'],
          alignItems: ['stretch', 'stretch', 'flex-start', 'flex-start'],
          justifyContent: 'center',
          gap: [4, 4, 3, 4],
          width: '100%'
        })}
      >
        <FreePlanCard activePlan={activePlan} nameAs={nameAs} />
        <ProPlanCard activePlan={activePlan} nameAs={nameAs} />
        <EnterprisePlanCard activePlan={activePlan} nameAs={nameAs} />
      </Flex>

      {footer !== 'none' && <PlansFooter footer={footer} />}
    </Container>
  )
}

export default Plans
