import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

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
        maxWidth: '260px',
        bg: 'white',
        borderRadius: 3,
        boxShadow: 2,
        overflow: 'hidden'
      })}
    >
      <Box css={theme({ height: '72px', bg: 'black10' })} />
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
        {TAGS.map(({ tag, ok }) => (
          <Text
            key={tag}
            css={theme({
              fontSize: 0,
              fontFamily: 'mono',
              borderRadius: 1,
              px: 1,
              color: ok ? 'green7' : 'red8',
              bg: ok ? 'green0' : 'red0'
            })}
          >
            {tag}
          </Text>
        ))}
      </Flex>
    </Box>
  </Flex>
)

export default LinkedInPostInspectorPreview
