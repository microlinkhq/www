import React from 'react'
import { Check as CheckIcon, X as XIcon } from 'lucide-react'
import { borders, colors, theme } from 'theme'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

import { SECTION_MAX_WIDTH, SectionContainer, SectionHead } from './shared'

const ComparisonColumn = ({ column, accent }) => {
  const positive = column.tone === 'positive'
  const Icon = positive ? CheckIcon : XIcon
  const iconColor = positive ? colors.close : colors.red6
  return (
    <Box
      css={theme({
        flex: 1,
        bg: 'white',
        borderRadius: 4,
        border: `${borders[1]} ${positive ? accent : colors.black10}`,
        boxShadow: positive
          ? `0 16px 40px ${colors.black10}`
          : `0 8px 24px ${colors.black05}`,
        p: [3, 4, 4, 4]
      })}
    >
      <Caps
        as='h3'
        css={theme({
          fontWeight: 'bold',
          fontSize: [1, 1, 2, 2],
          color: positive ? accent : 'black60',
          pb: 3
        })}
      >
        {column.heading}
      </Caps>
      <Flex as='ul' css={theme({ flexDirection: 'column', gap: 3, pl: 0 })}>
        {column.points.map(point => (
          <Flex
            as='li'
            key={point}
            css={theme({ alignItems: 'flex-start', gap: 2, listStyle: 'none' })}
          >
            <Box
              css={theme({
                flex: 'none',
                lineHeight: 0,
                pt: ['5px', '5px', '8px', '8px']
              })}
            >
              <Icon size={18} color={iconColor} />
            </Box>
            <Text
              css={theme({
                fontSize: [1, 1, 2, 2],
                color: positive ? 'black80' : 'black60'
              })}
            >
              {point}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  )
}

export const Comparison = ({ comparison, accent }) => (
  <SectionContainer id='why'>
    <SectionHead title={comparison.title} caption={comparison.caption} />
    <Flex
      css={theme({
        width: '100%',
        maxWidth: SECTION_MAX_WIDTH,
        mx: 'auto',
        flexDirection: ['column', 'column', 'row', 'row'],
        alignItems: 'stretch',
        gap: [3, 3, 4, 4]
      })}
    >
      {comparison.columns.map(column => (
        <ComparisonColumn
          key={column.heading}
          column={column}
          accent={accent}
        />
      ))}
    </Flex>
  </SectionContainer>
)
