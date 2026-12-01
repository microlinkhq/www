import React from 'react'

import Text from 'components/elements/Text'
import { FeatureTable, TableScroll } from 'components/elements/Table/Table'

export const AlternativeNeedsTable = ({ columns, rows, competitorKey }) => (
  <TableScroll>
    <FeatureTable>
      <thead>
        <tr>
          {columns.map(column => (
            <Text key={column} as='th' scope='col'>
              {column}
            </Text>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ id, need, microlink, ...row }) => (
          <tr key={id}>
            <Text as='th' scope='row'>
              {need}
            </Text>
            <td>{row[competitorKey]}</td>
            <td>{microlink}</td>
          </tr>
        ))}
      </tbody>
    </FeatureTable>
  </TableScroll>
)
