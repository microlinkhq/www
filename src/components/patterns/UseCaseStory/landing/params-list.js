import { theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import { withBrandLogos } from 'components/patterns/BrandName'
import { FeatureTable, TableScroll } from 'components/elements/Table/Table'

import { CodeStep } from './code-block'
import { ACCENT } from '../use-cases'

const COLUMNS = ['Parameter', 'Description']

export const ParamsList = ({ params }) => (
  <Box css={theme({ pt: 2 })}>
    <CodeStep css={theme({ color: ACCENT.text, pb: 2, display: 'block' })}>
      Parameters used
    </CodeStep>
    <TableScroll>
      <FeatureTable>
        <thead>
          <tr>
            {COLUMNS.map(column => (
              <Text key={column} as='th' scope='col'>
                {column}
              </Text>
            ))}
          </tr>
        </thead>
        <tbody>
          {params.map(({ name, href, note }) => (
            <tr key={name}>
              <Text as='th' scope='row' css={theme({ whiteSpace: 'nowrap' })}>
                <Link
                  href={href}
                  css={theme({ fontFamily: 'mono', fontWeight: 'bold' })}
                >
                  {name}
                </Link>
              </Text>
              <td>{withBrandLogos(note)}</td>
            </tr>
          ))}
        </tbody>
      </FeatureTable>
    </TableScroll>
  </Box>
)
