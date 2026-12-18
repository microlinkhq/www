import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'

export const CHANGELOG_TAGS = {
  New: { bg: 'green0', color: 'green9' },
  Improved: { bg: 'blue0', color: 'blue9' },
  Fixed: { bg: 'orange0', color: 'orange9' }
}

const TAG_WIDTH = '6.5em'

export const ChangelogTag = ({ children }) => (
  <Box
    as='strong'
    css={theme({
      display: 'inline-block',
      width: TAG_WIDTH,
      mr: 2,
      borderRadius: 3,
      textAlign: 'center',
      textTransform: 'uppercase',
      fontSize: 0,
      fontWeight: 'bold',
      letterSpacing: 1,
      ...CHANGELOG_TAGS[children]
    })}
  >
    {children}
  </Box>
)
