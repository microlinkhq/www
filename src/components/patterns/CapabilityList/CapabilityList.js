import React from 'react'
import styled from 'styled-components'
import { space, theme } from 'theme'

import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'

const WRAP_ON_TABLET = {
  '@media (min-width: 768px) and (max-width: 1199px)': {
    flexDirection: 'row',
    flexWrap: 'wrap',
    '& > *': { width: 'calc(50% - 12px)' }
  }
}

const MUTED_DESCRIPTION = { color: 'black70', lineHeight: 2 }

const List = styled(Flex)(
  theme({ gap: [3, 3, 3, 4], width: '100%' }),
  { flexDirection: 'column' },
  ({ $wrapOnTablet }) => ($wrapOnTablet ? WRAP_ON_TABLET : null)
)

const CapabilityItem = styled(Flex)`
  ${theme({ gap: 2, alignItems: 'flex-start' })};
`

const CapabilityIcon = styled(Flex)`
  ${({ $size }) => theme({ width: $size, height: $size })};
  ${theme({
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  })};
  color: ${({ $accent }) => $accent};
`

export const CapabilityList = ({
  items,
  accent,
  iconSize = space[4],
  wrapOnTablet = false,
  mutedDescription = false
}) => (
  <List $wrapOnTablet={wrapOnTablet}>
    {items.map(({ icon, title, description, links }) => (
      <CapabilityItem key={title}>
        <CapabilityIcon $accent={accent} $size={iconSize}>
          {icon}
        </CapabilityIcon>
        <Flex css={theme({ flexDirection: 'column', gap: 1 })}>
          <Text
            css={theme({
              fontWeight: 'bold',
              fontSize: [1, 1, 2, 2]
            })}
          >
            {title}
          </Text>
          <Text
            css={theme({
              fontSize: [0, 0, 1, 1],
              ...(mutedDescription && MUTED_DESCRIPTION)
            })}
          >
            {description}
          </Text>
          {links && (
            <Flex
              css={theme({
                pt: 1,
                gap: 3,
                flexWrap: 'wrap',
                fontSize: [1, 1, 2, 2]
              })}
            >
              {links.map(({ label, href }) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            </Flex>
          )}
        </Flex>
      </CapabilityItem>
    ))}
  </List>
)
