import { layout, theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

const RequestCard = ({ id, title, body, actions, children }) => (
  <Box
    as='section'
    id={id}
    aria-labelledby={`${id}-title`}
    css={theme({
      maxWidth: layout.small,
      mx: 'auto',
      width: '100%',
      my: 5,
      p: [3, 3, 4, 4],
      bg: 'white',
      border: 1,
      borderColor: 'black10',
      borderRadius: 4,
      boxShadow: 2
    })}
  >
    <Text as='h2' id={`${id}-title`} css={theme({ fontWeight: 'bold', m: 0 })}>
      {title}
    </Text>
    <Text css={theme({ pt: 2, color: 'black80' })}>{body}</Text>
    <Flex
      css={theme({
        pt: 3,
        gap: 3,
        flexDirection: ['column', 'row', 'row', 'row'],
        alignItems: ['flex-start', 'center', 'center', 'center']
      })}
    >
      {actions}
    </Flex>
    {children}
  </Box>
)

export default RequestCard
