import React from 'react'

import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import { ClientsRow } from 'components/patterns/Clients/ClientsRow'
import { theme, SECTION_VERTICAL_SPACING } from 'theme'

const Clients = () => (
  <Container
    as='section'
    id='clients'
    css={theme({
      alignItems: 'center',
      maxWidth: '100%',
      bg: 'white',
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 4, 4]
    })}
  >
    <Caps
      css={theme({
        fontSize: [0, 1, 1, 1],
        fontWeight: 'bold',
        color: 'black60',
        letterSpacing: 3,
        textAlign: 'center'
      })}
    >
      Trusted by teams shipping to production
    </Caps>
    <ClientsRow width='100%' />
  </Container>
)

export default Clients
