import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import { useMounted } from 'components/hook/use-mounted'
import { ArrowLinkLabel } from 'components/patterns/ArrowLink'
import { Button } from 'components/elements/Button/Button'
import { Logo } from 'components/pages/home/hero/connect-menu-chrome'
import {
  hideFailedLogo,
  logoSrc
} from 'components/pages/home/hero/connect-menu'
import { isExternal } from 'components/pages/home/hero/connect-options'
import { trackEvent } from 'helpers/gtag'
import { colors, space, theme, transition } from 'theme'

import { CopyField } from './copy-field'

const LOGO_SIZE = 32

const track = (client, action) =>
  trackEvent('agents connect', { client: client.id, action })

const Card = styled(Link)`
  ${theme({
    display: 'flex',
    bg: 'white',
    color: 'black',
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    minWidth: 0,
    textAlign: 'left',
    textDecoration: 'none',
    _hover: { color: 'black' }
  })};
  scroll-margin-top: 96px;
  transition: border-color ${transition.short};

  > a {
    display: flex;
    flex-direction: column;
    flex: 1;
    gap: ${space[2]};
    padding: ${space[4]};
    color: inherit;
    text-decoration: none;
  }

  &:hover {
    ${theme({ borderColor: 'black20' })};
  }

  &:focus-within {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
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

const DesktopOnly = styled(Box)`
  @media (pointer: coarse) {
    display: none;
  }
`

const TouchOnly = styled(Text)`
  ${theme({ display: 'none', fontSize: 0, color: 'black50' })};

  @media (pointer: coarse) {
    display: block;
  }
`

export const linkTarget = href =>
  isExternal(href)
    ? { target: '_blank', rel: 'noopener noreferrer' }
    : { target: undefined, rel: undefined }

const ClientLink = ({ client }) => (
  <Button
    as='a'
    href={client.menu.href}
    {...linkTarget(client.menu.href)}
    onClick={() => track(client, 'open')}
  >
    {client.menu.cta}
  </Button>
)

export const ClientAction = ({ client }) => {
  if (!client.menu.href) {
    return (
      <CopyField
        label={client.menu.copies}
        value={client.menu.copy}
        onCopy={() => track(client, 'copy')}
      />
    )
  }
  if (!client.menu.desktopOnly) return <ClientLink client={client} />
  return (
    <>
      <DesktopOnly>
        <ClientLink client={client} />
      </DesktopOnly>
      <TouchOnly>Open this page on your computer to install it.</TouchOnly>
    </>
  )
}

export const ClientCard = ({ client }) => (
  <Card id={client.id} href={client.path}>
    <Flex css={theme({ alignItems: 'center', gap: 3 })}>
      <ClientLogo client={client} />
      <Text as='h4' css={theme({ m: 0, fontWeight: 'bold', color: 'black' })}>
        {client.label}
      </Text>
    </Flex>
    <Text css={theme({ m: 0, fontSize: 1, color: 'black60' })}>
      Covers {client.covers}.
    </Text>
    <Box css={theme({ mt: 'auto', pt: 2 })}>
      <ArrowLinkLabel>Set it up</ArrowLinkLabel>
    </Box>
  </Card>
)
