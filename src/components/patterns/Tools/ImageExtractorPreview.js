import React from 'react'
import { Check } from 'lucide-react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { PreviewCard } from './PreviewCard'

const CHECK_SIZE = 10

const TILES = [
  'linear-gradient(135deg, #fbbf24 0%, #db2777 100%)',
  'linear-gradient(135deg, #38bdf8 0%, #312e81 100%)',
  'linear-gradient(135deg, #34d399 0%, #0f766e 100%)',
  'linear-gradient(135deg, #a78bfa 0%, #6d28d9 100%)',
  'linear-gradient(135deg, #fb7185 0%, #7c2d12 100%)',
  'linear-gradient(135deg, #94a3b8 0%, #0f172a 100%)'
]

const ImageExtractorPreview = () => (
  <PreviewCard>
    <Box
      aria-hidden
      css={theme({
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 2,
        p: 2
      })}
    >
      {TILES.map(background => (
        <Box
          key={background}
          css={theme({ height: '44px', borderRadius: 2, p: 1 })}
          style={{ background }}
        >
          <Flex
            css={theme({
              width: '14px',
              height: '14px',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 1,
              bg: 'link',
              color: 'white'
            })}
          >
            <Check size={CHECK_SIZE} />
          </Flex>
        </Box>
      ))}
    </Box>
    <Flex css={theme({ px: 2, pb: 2, alignItems: 'center', gap: 2 })}>
      <Text
        css={theme({
          fontSize: 0,
          fontWeight: 'bold',
          textTransform: 'uppercase',
          bg: 'secondary',
          color: 'white',
          borderRadius: 1,
          px: 2,
          py: 1
        })}
      >
        Download {TILES.length}
      </Text>
      <Text css={theme({ fontSize: 0, color: 'link' })}>Copy URLs</Text>
    </Flex>
  </PreviewCard>
)

export default ImageExtractorPreview
