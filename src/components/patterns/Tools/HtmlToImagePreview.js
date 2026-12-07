import React from 'react'
import { ArrowRight } from 'lucide-react'
import { colors, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

const SOURCE_LINES = [
  '<style>',
  '  h1 { color: #fff }',
  '</style>',
  '<h1>Hello</h1>'
]

const CARD_GRADIENT =
  'linear-gradient(135deg, #0f172a 0%, #312e81 55%, #db2777 100%)'

const HtmlToImagePreview = () => (
  <Flex
    aria-hidden
    css={theme({
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      px: 3
    })}
  >
    <Box
      css={theme({
        bg: 'white',
        border: 1,
        borderColor: 'black10',
        borderRadius: 2,
        boxShadow: 2,
        px: 2,
        py: 2
      })}
    >
      {SOURCE_LINES.map(line => (
        <Text
          key={line}
          css={theme({
            fontSize: 0,
            fontFamily: 'mono',
            color: 'black60',
            whiteSpace: 'pre'
          })}
        >
          {line}
        </Text>
      ))}
    </Box>
    <ArrowRight size={20} color={colors.black40} />
    <Flex
      css={theme({
        width: '120px',
        height: '63px',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 2,
        boxShadow: 2,
        color: 'white',
        fontWeight: 'bold',
        fontSize: 2
      })}
      style={{ background: CARD_GRADIENT }}
    >
      Hello
    </Flex>
  </Flex>
)

export default HtmlToImagePreview
