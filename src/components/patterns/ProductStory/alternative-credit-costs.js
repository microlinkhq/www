import { layout, theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { FeatureTable, TableScroll } from 'components/elements/Table/Table'

import { Section, SectionHeader } from './section'

export const AlternativeCreditCosts = ({
  id,
  title,
  caption,
  columns,
  rows,
  footnote
}) => (
  <Section id={id} bg='pinky'>
    <SectionHeader title={title} caption={caption} />

    <TableScroll>
      <FeatureTable>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <Text
                key={column}
                as='th'
                scope='col'
                css={index === 0 ? null : theme({ textAlign: 'right' })}
              >
                {column}
              </Text>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ config, credits, pages }) => (
            <tr key={config}>
              <th scope='row'>{config}</th>
              <Text
                as='td'
                css={[theme({ textAlign: 'right' }), { whiteSpace: 'nowrap' }]}
              >
                {credits}
              </Text>
              <Text
                as='td'
                css={[theme({ textAlign: 'right' }), { whiteSpace: 'nowrap' }]}
              >
                {pages}
              </Text>
            </tr>
          ))}
        </tbody>
      </FeatureTable>
    </TableScroll>

    <Box css={theme({ pt: [3, 3, 4, 4], mx: 'auto', maxWidth: layout.normal })}>
      <Text css={theme({ fontSize: 0, color: 'black60', lineHeight: 2 })}>
        {footnote}
      </Text>
    </Box>
  </Section>
)
