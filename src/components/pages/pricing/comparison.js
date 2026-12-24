import React from 'react'
import styled from 'styled-components'
import { Check as CheckIcon } from 'lucide-react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import LucideIcon from 'components/icons/Lucide'
import { useCurrencyContext } from 'components/hook/use-currency'
import Caption from 'components/patterns/Caption/Caption'
import { entryPlanFor } from 'helpers/pro-plans'
import { colors, layout, theme, shadows, SECTION_VERTICAL_SPACING } from 'theme'
import { comparisonRows, PLAN_NAMES } from './comparison-rows'
import { LONGER_TIMEOUT_PLAN } from 'helpers/plan-timeouts'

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

const MobileComparisonStack = ({ plan, planIndex, rows }) => (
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
        color: planIndex === 1 ? 'secondary' : 'black',
        px: 3,
        py: 3,
        borderBottom: 1,
        borderBottomColor: 'black10'
      })}
    >
      {plan}
    </Text>
    <Box css={theme({ pt: 2, px: 3, pb: 3 })}>
      {rows.map(({ label, values }) => (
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

const Comparison = () => {
  const [, region] = useCurrencyContext()
  const rows = comparisonRows(entryPlanFor(region))

  return (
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
          add volume and the prompt parameter, with longer timeouts from{' '}
          {LONGER_TIMEOUT_PLAN.name} up. Upgrade or downgrade in a click.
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
            {rows.map(({ label, values }) => (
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
          <MobileComparisonStack
            key={plan}
            plan={plan}
            planIndex={i}
            rows={rows}
          />
        ))}
      </Box>
    </Container>
  )
}

export default Comparison
