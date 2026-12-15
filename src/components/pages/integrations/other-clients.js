import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import ArrowLink from 'components/patterns/ArrowLink'
import { AGENT_CLIENTS } from 'helpers/agent-clients'
import { INTEGRATIONS_PATH } from 'helpers/agent-setup'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

export const OtherClients = ({ client }) => (
  <Container
    as='nav'
    aria-label='Other clients'
    css={theme({
      alignItems: 'center',
      maxWidth: layout.normal,
      py: SECTION_VERTICAL_SPACING,
      px: 4,
      borderTop: 1,
      borderTopColor: 'black05'
    })}
  >
    <Text css={theme({ color: 'black60', fontSize: 1 })}>
      Using another client?
    </Text>
    <Flex
      as='ul'
      css={theme({
        listStyle: 'none',
        m: 0,
        mt: 3,
        p: 0,
        gap: 3,
        flexWrap: 'wrap',
        justifyContent: 'center'
      })}
    >
      {AGENT_CLIENTS.filter(other => other.id !== client.id).map(other => (
        <li key={other.id}>
          <Link href={other.path}>{other.label}</Link>
        </li>
      ))}
    </Flex>
    <Box css={theme({ mt: 4 })}>
      <ArrowLink href={INTEGRATIONS_PATH}>All integrations</ArrowLink>
    </Box>
  </Container>
)
