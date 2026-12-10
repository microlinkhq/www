import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Check, X } from 'lucide-react'

const STATUS_ICON_SIZE = 10

const TAGS = [
  { tag: 'og:title', ok: true },
  { tag: 'og:image', ok: true },
  { tag: 'og:url', ok: false }
]

const LinkedInPostInspectorPreview = () => (
  <Flex
    css={theme({
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      px: 3
    })}
  >
    <Box
      css={theme({
        width: '100%',
        maxWidth: '290px',
        bg: 'white',
        borderRadius: 3,
        boxShadow: 2,
        overflow: 'hidden'
      })}
    >
      <Box
        css={theme({ height: ['32px', '32px', '72px', '72px'], bg: 'black10' })}
      />
      <Box css={theme({ px: 2, py: 2 })}>
        <Box
          css={theme({
            width: '80%',
            height: '6px',
            borderRadius: 1,
            bg: 'black80'
          })}
        />
        <Text css={theme({ pt: 1, fontSize: 0, color: 'black60' })}>
          example.com
        </Text>
      </Box>
      <Flex
        css={theme({
          px: 2,
          pb: 2,
          gap: 1,
          flexWrap: 'wrap',
          borderTop: 1,
          borderTopColor: 'black05',
          pt: 2
        })}
      >
        {TAGS.map(({ tag, ok }) => {
          const Icon = ok ? Check : X
          return (
            <Text
              key={tag}
              css={theme({
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px',
                fontSize: 0,
                fontFamily: 'mono',
                borderRadius: 1,
                px: 1,
                color: ok ? 'green7' : 'red8',
                bg: ok ? 'green0' : 'red0'
              })}
            >
              <Icon
                width={STATUS_ICON_SIZE}
                height={STATUS_ICON_SIZE}
                strokeWidth={3}
                aria-hidden='true'
              />
              {tag}
            </Text>
          )
        })}
      </Flex>
    </Box>
  </Flex>
)

export default LinkedInPostInspectorPreview
