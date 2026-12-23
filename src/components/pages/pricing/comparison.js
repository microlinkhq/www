import React from 'react'
import styled from 'styled-components'
import { Check as CheckIcon } from 'lucide-react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import { DEFAULT_PLAN, TOP_PLAN } from 'helpers/pro-plans'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import LucideIcon from 'components/icons/Lucide'
import Caption from 'components/patterns/Caption/Caption'
import { colors, layout, theme, shadows, SECTION_VERTICAL_SPACING } from 'theme'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'

const PLAN_NAMES = ['Free', 'Pro', 'Business', 'Enterprise']

const COMPARISON_ROWS = [
  {
    label: 'Daily quota',
    values: [
      `${FREE_PLAN_REQUESTS_PER_DAY} req/day`,
      'Unlimited',
      'Unlimited',
      'Unlimited'
    ]
  },
  {
    label: 'Monthly quota',
    values: [
      'Daily only',
      `${DEFAULT_PLAN.reqsPerMonthPretty} – ${TOP_PLAN.reqsPerMonthPretty} req/month`,
      'Aligned to your usage',
      'Custom'
    ]
  },
  { label: 'Custom cache key', values: [true, true, true, true] },
  { label: 'Configurable TTL', values: [true, true, true, true] },
  { label: 'Custom HTTP headers', values: [true, true, true, true] },
  { label: 'Automatic proxy resolution', values: [true, true, true, true] },
  { label: 'Adblock & cookie banners', values: [true, true, true, true] },
  {
    label: 'Global CDN edge cache',
    values: ['Shared', 'Shared', 'Shared', 'Dedicated']
  },
  {
    label: 'Concurrency',
    values: [String(FREE_PLAN_CONCURRENT_REQUESTS), '∞', '∞', '∞']
  },
  {
    label: 'Request timeout',
    values: [
      `${FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds`,
      `${PRO_PLAN_REQUEST_TIMEOUT_SECONDS} seconds`,
      `${PRO_PLAN_REQUEST_TIMEOUT_SECONDS} seconds`,
      `${PRO_PLAN_REQUEST_TIMEOUT_SECONDS} seconds`
    ]
  },
  { label: 'SLA', values: ['Best effort', '99.9%', '99.9%', '99.9%'] },
  { label: 'Dedicated endpoint', values: [false, false, false, true] },
  {
    label: 'Payment method',
    values: ['No card needed', 'Card', 'Card or invoice', 'Card or invoice']
  },
  { label: 'PO number on invoice', values: [false, false, true, true] },
  {
    label: 'Payment terms',
    values: [false, 'Monthly, by card', 'Net 30', 'Net 30']
  },
  { label: 'Signed NDA, DPA & MSA', values: [false, false, true, true] },
  { label: 'Vendor assessments', values: [false, false, true, true] },
  {
    label: 'Named contacts',
    values: [false, false, 'Commercial & technical', 'Commercial & technical']
  },
  {
    label: 'Support',
    values: [
      'Community',
      'Priority email',
      'Email, no ticket queue',
      'Dedicated Slack channel'
    ]
  },
  {
    label: 'First response',
    values: ['Community', 'Best effort', '1 business day', '12 hours']
  }
]

const ComparisonTable = styled(Box)`
  ${theme({ width: '100%', bg: 'white', borderRadius: 3, overflow: 'hidden' })}
  border: 1px solid ${colors.black10};
  box-shadow: ${shadows[1]};
`

const ComparisonRow = styled(Flex)`
  ${theme({ alignItems: 'stretch', width: '100%' })}
  border-top: 1px solid ${colors.black10};
  &:first-of-type {
    border-top: 0;
  }
`

const ComparisonHeaderRow = styled(ComparisonRow)`
  ${theme({ bg: 'black05' })}
  border-top: 0;
`

const ComparisonLabelCell = styled(Flex)`
  ${theme({
    flex: '1.4 1 0',
    minWidth: 0,
    px: [2, 3, 4, 4],
    py: [3, 3, 3, 3],
    alignItems: 'center',
    justifyContent: 'flex-start',
    fontFamily: 'sans',
    fontSize: [0, 1, '15px', '15px'],
    fontWeight: 'bold',
    color: 'black'
  })}
`

const ComparisonPlanCell = styled(Flex)`
  ${theme({
    flex: '1 1 0',
    minWidth: 0,
    px: [2, 3, 3, 3],
    py: [3, 3, 3, 3],
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    fontFamily: 'sans',
    fontSize: [0, 1, 1, 1],
    color: 'black80',
    fontVariantNumeric: 'tabular-nums'
  })}
`

const ComparisonProPlanCell = styled(ComparisonPlanCell)`
  ${theme({ bg: 'pink0', color: 'black' })}
`

const ComparisonHeaderLabelCell = styled(ComparisonLabelCell)`
  ${theme({ fontSize: [0, 1, 2, 2], letterSpacing: 1 })}
`

const ComparisonHeaderPlanCell = styled(ComparisonPlanCell)`
  ${theme({ fontWeight: 'bold', color: 'black', fontSize: [0, 1, 2, 2] })}
`

const ComparisonProHeaderPlanCell = styled(ComparisonHeaderPlanCell)`
  ${theme({ bg: 'black05', color: 'secondary' })}
`

const NOT_INCLUDED_MARK = '—'

const renderComparisonValue = value => {
  if (value === true) {
    return (
      <LucideIcon
        icon={CheckIcon}
        size='16px'
        css={theme({ color: 'secondary' })}
        aria-label='Included'
      />
    )
  }
  if (value === false) {
    return (
      <Text
        as='span'
        aria-label='Not included'
        css={theme({ color: 'black30', fontWeight: 'bold' })}
      >
        {NOT_INCLUDED_MARK}
      </Text>
    )
  }
  return value
}

const MobileComparisonStack = ({ plan, planIndex }) => (
  <Box
    css={theme({
      bg: 'white',
      borderRadius: 3,
      border: 1,
      borderColor: 'black10',
      fontFamily: 'sans',
      overflow: 'hidden'
    })}
  >
    <Text
      css={theme({
        fontSize: 2,
        fontWeight: 'bold',
        bg: planIndex === 1 ? 'pink0' : 'white',
        px: 3,
        py: 3,
        borderBottom: 1,
        borderBottomColor: 'black10'
      })}
      style={{ color: planIndex === 1 ? colors.secondary : colors.black }}
    >
      {plan}
    </Text>
    <Box css={theme({ pt: 2, px: 3, pb: 3 })}>
      {COMPARISON_ROWS.map(({ label, values }) => (
        <Flex
          key={label}
          css={theme({
            justifyContent: 'space-between',
            alignItems: 'center',
            py: 2,
            fontSize: 1
          })}
        >
          <Text as='span' css={theme({ color: 'black70', pr: 2 })}>
            {label}
          </Text>
          <Box css={theme({ textAlign: 'right', color: 'black' })}>
            {renderComparisonValue(values[planIndex])}
          </Box>
        </Flex>
      ))}
    </Box>
  </Box>
)

const Comparison = () => (
  <Container
    as='section'
    id='comparison'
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
        Compare every feature,
        <LineBreak />
        side by <span css={theme({ color: 'secondary' })}>side</span>.
      </Subhead>
      <Caption forwardedAs='div' css={theme({ pt: [3, 3, 4, 4] })}>
        Every plan, free included, unlocks proxy, headers and ttl. Paid plans
        add volume, the prompt parameter and a longer timeout. Upgrade or
        downgrade in a click.
      </Caption>
    </Box>

    <Box
      css={theme({
        display: ['none', 'none', 'block', 'block'],
        width: '100%',
        maxWidth: layout.large
      })}
    >
      <ComparisonTable role='table'>
        <Box role='rowgroup'>
          <ComparisonHeaderRow role='row'>
            <ComparisonHeaderLabelCell role='columnheader'>
              Feature
            </ComparisonHeaderLabelCell>
            {PLAN_NAMES.map((name, i) =>
              i === 1
                ? (
                  <ComparisonProHeaderPlanCell role='columnheader' key={name}>
                    {name}
                  </ComparisonProHeaderPlanCell>
                  )
                : (
                  <ComparisonHeaderPlanCell role='columnheader' key={name}>
                    {name}
                  </ComparisonHeaderPlanCell>
                  )
            )}
          </ComparisonHeaderRow>
        </Box>
        <Box role='rowgroup'>
          {COMPARISON_ROWS.map(({ label, values }) => (
            <ComparisonRow role='row' key={label}>
              <ComparisonLabelCell role='rowheader'>
                {label}
              </ComparisonLabelCell>
              {values.map((value, i) =>
                i === 1
                  ? (
                    <ComparisonProPlanCell role='cell' key={PLAN_NAMES[i]}>
                      {renderComparisonValue(value)}
                    </ComparisonProPlanCell>
                    )
                  : (
                    <ComparisonPlanCell role='cell' key={PLAN_NAMES[i]}>
                      {renderComparisonValue(value)}
                    </ComparisonPlanCell>
                    )
              )}
            </ComparisonRow>
          ))}
        </Box>
      </ComparisonTable>
    </Box>

    <Box
      css={theme({
        display: ['flex', 'flex', 'none', 'none'],
        flexDirection: 'column',
        gap: 3,
        width: '100%',
        maxWidth: layout.normal
      })}
    >
      {PLAN_NAMES.map((plan, i) => (
        <MobileComparisonStack key={plan} plan={plan} planIndex={i} />
      ))}
    </Box>
  </Container>
)

export default Comparison
