import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { MAX_ERRORS_PER_ANSWER } from 'helpers/sitemap'

const MAX_HEIGHT = '240px'

const titleOf = ({ length }) => {
  if (length === 1) return '1 problem while reading the sitemaps'
  const count = length < MAX_ERRORS_PER_ANSWER ? length : `${length} or more`
  return `${count} problems while reading the sitemaps`
}

export const UnreadSitemaps = ({ errors }) => (
  <Box
    as='section'
    aria-labelledby='unread-sitemaps'
    css={theme({
      mt: 3,
      p: 3,
      border: 1,
      borderColor: 'black10',
      borderRadius: 3,
      textAlign: 'left'
    })}
  >
    <Text
      as='h2'
      id='unread-sitemaps'
      css={theme({ m: 0, fontSize: 1, fontWeight: 'bold' })}
    >
      {titleOf(errors)}
    </Text>
    <Text as='p' css={theme({ m: 0, pt: 1, fontSize: 1, color: 'black60' })}>
      Some pages may be missing from the list.
    </Text>
    <Box
      as='ul'
      css={theme({
        listStyle: 'none',
        m: 0,
        p: 0,
        pt: 2,
        maxHeight: MAX_HEIGHT,
        overflowY: 'auto',
        overscrollBehavior: 'contain'
      })}
    >
      {errors.map(({ url, message }) => (
        <Box as='li' key={`${url} ${message}`} css={theme({ pt: 2 })}>
          <Text
            css={theme({
              fontFamily: 'mono',
              fontSize: 0,
              overflowWrap: 'anywhere'
            })}
          >
            {url}
          </Text>
          <Text css={theme({ fontSize: 0, color: 'black60' })}>{message}</Text>
        </Box>
      ))}
    </Box>
  </Box>
)
