import { ArrowUpRight } from 'lucide-react'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import { useMounted } from 'components/hook/use-mounted'
import { Logo } from 'components/pages/home/hero/connect-menu-chrome'
import {
  hideFailedLogo,
  logoSrc
} from 'components/pages/home/hero/connect-menu'
import { colors, theme, transition } from 'theme'

const LOGO_SIZE = 32
const CARD_LOGO_SIZE = 24
const ARROW_SIZE = 18

const Card = styled(Link)`
  ${theme({
    position: 'relative',
    display: 'flex',
    bg: 'white',
    color: 'black',
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    minWidth: 0,
    textAlign: 'left',
    textDecoration: 'none',
    _hover: { color: 'black', borderColor: 'black30' },
    '> a': { gap: [2, 2, 3, 3], px: [2, 2, 3, 3], py: 3 }
  })};
  scroll-margin-top: 96px;
  transition: border-color ${transition.short};

  > a {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
    color: inherit;
    text-decoration: none;
  }

  [data-arrow] {
    ${theme({
      position: 'absolute',
      top: 2,
      right: 2,
      color: 'black30'
    })};
    transition: color ${transition.short};
  }

  &:hover [data-arrow],
  &:focus-within [data-arrow] {
    ${theme({ color: 'link' })};
  }

  &:focus-within {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }

  @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
    transition: border-color ${transition.short}, transform ${transition.short};

    [data-arrow] {
      transition: color ${transition.short}, transform ${transition.short};
    }

    &:hover {
      transform: translateY(-2px);
    }

    &:hover [data-arrow] {
      transform: translate(2px, -2px);
    }
  }
`

const LogoPlaceholder = styled(Box)`
  ${theme({ flex: 'none' })};
  width: ${({ size }) => size}px;
  height: ${({ size }) => size}px;
`

export const ClientLogo = ({ client, size = LOGO_SIZE }) => {
  const mounted = useMounted()
  if (!mounted) return <LogoPlaceholder aria-hidden='true' size={size} />
  return (
    <Logo
      alt=''
      width={size}
      height={size}
      decoding='async'
      loading='lazy'
      src={logoSrc(client.logo, client.domain)}
      onError={hideFailedLogo}
    />
  )
}

const HubCard = ({ id, href, title, action, media }) => (
  <Card id={id} href={href}>
    {media}
    <Box css={theme({ flex: 1, minWidth: 0 })}>
      <Text
        as='h3'
        css={theme({ m: 0, fontWeight: 'bold', color: 'black', lineHeight: 1 })}
      >
        {title}
      </Text>
      <Text css={theme({ m: 0, fontSize: 0, color: 'black60' })}>{action}</Text>
    </Box>
    <Box data-arrow css={theme({ display: ['none', 'none', 'flex'] })}>
      <ArrowUpRight size={ARROW_SIZE} aria-hidden />
    </Box>
  </Card>
)

export const ClientCard = ({ client }) => (
  <HubCard
    id={client.id}
    href={client.path}
    title={client.label}
    action={client.summary}
    media={<ClientLogo client={client} size={CARD_LOGO_SIZE} />}
  />
)

export const ToolCard = ({ tool: { id, path, label, action, icon: Icon } }) => (
  <HubCard
    id={id}
    href={path}
    title={label}
    action={action}
    media={
      <Box css={theme({ flex: 'none', display: 'flex' })}>
        <Icon size={CARD_LOGO_SIZE} aria-hidden />
      </Box>
    }
  />
)
