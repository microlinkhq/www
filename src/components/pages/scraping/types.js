import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import { Link } from 'components/elements/Link'
import {
  FeatureTable,
  Section,
  SectionHeader,
  TableScroll
} from 'components/patterns/ProductStory'
import { RequestExamples } from 'components/patterns/RequestExample'

import { TYPE_EXAMPLES } from './examples'
import { TYPES } from './shared'

const LinkedTable = styled(FeatureTable)`
  th a {
    ${theme({ color: 'link', _hover: { color: 'hoverLink' } })}
  }
`

const TypesTable = () => (
  <TableScroll>
    <LinkedTable>
      <thead>
        <tr>
          <th scope='col'>Type</th>
          <th scope='col'>What you get</th>
        </tr>
      </thead>
      <tbody>
        {TYPES.rows.map(({ type, returns, href }) => (
          <tr key={type}>
            <th scope='row'>
              <Link href={href}>{type}</Link>
            </th>
            <td>{returns}</td>
          </tr>
        ))}
      </tbody>
    </LinkedTable>
  </TableScroll>
)

export const Types = () => (
  <Section id='types'>
    <SectionHeader title={TYPES.title} caption={TYPES.caption} />
    <TypesTable />
    <Box css={theme({ pt: [4, 4, 5, 5] })}>
      <RequestExamples examples={TYPE_EXAMPLES} />
    </Box>
  </Section>
)
