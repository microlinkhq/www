import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { PreviewCard } from './PreviewCard'

const SWATCHES = ['#533AFD', '#FFFFFF', '#F8FAFD', '#061B31', '#50617A']
const TOKENS = ['primary: "#533AFD"', 'rounded.md: 4px', 'body-md: 16px / 300']

const DesignMdPreview = () => (
  <PreviewCard>
    <Text
      css={theme({
        fontSize: 0,
        fontWeight: 'bold',
        px: 2,
        py: 1,
        borderBottom: 1,
        borderColor: 'black10'
      })}
    >
      DESIGN.md
    </Text>
    <Flex css={theme({ height: '32px' })}>
      {SWATCHES.map(color => (
        <Box
          key={color}
          css={theme({ flex: 1 })}
          style={{ background: color }}
        />
      ))}
    </Flex>
    <Box css={theme({ px: 2, py: 2 })}>
      {TOKENS.map(token => (
        <Text
          key={token}
          css={theme({
            fontSize: 0,
            fontFamily: 'mono',
            color: 'black60',
            lineHeight: 2
          })}
        >
          {token}
        </Text>
      ))}
    </Box>
  </PreviewCard>
)

export default DesignMdPreview
