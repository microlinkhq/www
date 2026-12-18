import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'

export const CHANGELOG_TAGS = {
  New: { bg: 'green0', color: 'green9' },
  Improved: { bg: 'blue0', color: 'blue9' },
  Fixed: { bg: 'orange0', color: 'orange9' }
}

const TAG_FONT_SIZE = '12px'

export const isChangelogTag = name => Object.hasOwn(CHANGELOG_TAGS, name)

export const ChangelogTag = ({ children }) => {
  if (!isChangelogTag(children)) return <strong>{children}</strong>
  return (
    <Box
      as='strong'
      css={theme({
        display: 'inline-block',
        px: 2,
        borderRadius: 3,
        textTransform: 'uppercase',
        fontFamily: 'sans',
        fontSize: TAG_FONT_SIZE,
        lineHeight: 2,
        fontWeight: 'bold',
        letterSpacing: 1,
        ...CHANGELOG_TAGS[children]
      })}
    >
      {children}
    </Box>
  )
}
