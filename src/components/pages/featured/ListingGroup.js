import { theme, layout } from 'theme'
import Subhead from 'components/elements/Subhead'
import Flex from 'components/elements/Flex'
import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import React from 'react'

import ListingCard from './ListingCard'

const GROUP_TITLE_FONT_SIZE = [2, 2, 3, 3]

const ListingGroup = ({ group }) => (
  <Flex
    as='section'
    id={group.id}
    aria-labelledby={`${group.id}-title`}
    css={theme({
      flexDirection: ['column', 'column', 'row', 'row'],
      gap: [3, 3, 4, 4],
      width: '100%',
      maxWidth: layout.large
    })}
  >
    <Box css={theme({ flexShrink: 0, width: ['100%', '100%', '30%', '30%'] })}>
      <Subhead
        forwardedAs='h2'
        id={`${group.id}-title`}
        css={theme({
          fontSize: GROUP_TITLE_FONT_SIZE,
          color: 'black',
          textAlign: 'left',
          m: 0
        })}
      >
        {group.title}
      </Subhead>
      <Text
        css={theme({ color: 'black60', fontSize: 0, lineHeight: 1, pt: 2 })}
      >
        {group.description}
      </Text>
    </Box>
    <Box
      as='ul'
      css={theme({
        listStyle: 'none',
        m: 0,
        p: 0,
        width: '100%',
        minWidth: 0,
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', 'repeat(2, 1fr)', 'repeat(2, 1fr)'],
        alignContent: 'flex-start',
        gap: 3
      })}
    >
      {group.listings.map(listing => (
        <ListingCard key={listing.url} listing={listing} />
      ))}
    </Box>
  </Flex>
)

export default ListingGroup
