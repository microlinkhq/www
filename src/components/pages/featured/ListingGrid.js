import { theme, layout } from 'theme'
import Box from 'components/elements/Box'
import React from 'react'

import ListingCard from './ListingCard'
import { LISTINGS } from './listings'

const ListingGrid = () => (
  <Box
    as='ul'
    css={theme({
      listStyle: 'none',
      m: 0,
      p: 0,
      width: '100%',
      maxWidth: layout.large,
      display: 'grid',
      gridTemplateColumns: ['1fr', '1fr', 'repeat(2, 1fr)', 'repeat(3, 1fr)'],
      gap: 3
    })}
  >
    {LISTINGS.map(listing => (
      <ListingCard key={listing.url} listing={listing} />
    ))}
  </Box>
)

export default ListingGrid
