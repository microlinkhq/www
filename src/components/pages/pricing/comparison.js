import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import LineBreak from 'components/elements/LineBreak'
import Subhead from 'components/elements/Subhead'
import {
  CellValue,
  FeatureTable,
  TableScroll
} from 'components/elements/Table/Table'
import { useCurrencyContext } from 'components/hook/use-currency'
import Caption from 'components/patterns/Caption/Caption'
import { entryPlanFor } from 'helpers/pro-plans'
import { breakpoints, layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import { comparisonRows, PLAN_NAMES } from './comparison-rows'
import { LONGER_TIMEOUT_PLAN } from 'helpers/plan-timeouts'

const PLAN_COLUMN_WIDTH = '18%'
const PLAN_COLUMN_MIN_WIDTH = '128px'

const PlansTable = styled(FeatureTable)`
  @media (max-width: ${breakpoints[0]}) {
    tbody tr {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      ${theme({ columnGap: 3, py: 3 })}
    }

    tbody th {
      grid-column: 1 / -1;
    }

    td {
      ${theme({ textAlign: 'center' })}
    }
  }
`

const PlanHeader = styled('th')`
  ${theme({
    textAlign: 'center',
    width: PLAN_COLUMN_WIDTH,
    minWidth: PLAN_COLUMN_MIN_WIDTH
  })}
`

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

      <Box css={theme({ width: '100%', maxWidth: layout.large })}>
        <TableScroll>
          <PlansTable>
            <thead>
              <tr>
                <th scope='col'>Feature</th>
                {PLAN_NAMES.map(name => (
                  <PlanHeader key={name} scope='col'>
                    {name}
                  </PlanHeader>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ label, values }) => (
                <tr key={label}>
                  <th scope='row'>{label}</th>
                  {PLAN_NAMES.map((name, i) => (
                    <td key={name} data-label={name}>
                      <CellValue value={values[i]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </PlansTable>
        </TableScroll>
      </Box>
    </Container>
  )
}

export default Comparison
