import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { useMounted } from 'components/hook/use-mounted'
import { ArrowLinkLabel } from 'components/patterns/ArrowLink'
import { Logo } from 'components/pages/home/hero/connect-menu-chrome'
import {
  hideFailedLogo,
  logoSrc
} from 'components/pages/home/hero/connect-menu'
import { isExternal } from 'components/pages/home/hero/connect-options'
import { trackEvent } from 'helpers/gtag'
import { theme } from 'theme'

import { CopyField } from './copy-field'

const LOGO_SIZE = 32

const track = (client, action) =>
  trackEvent('agents connect', { client: client.id, action })

const Card = styled(Flex).attrs({ as: 'article' })`
  ${theme({
    flexDirection: 'column',
    gap: 3,
    p: 4,
    bg: 'white',
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    minWidth: 0,
    textAlign: 'left'
  })};
  scroll-margin-top: 96px;
`

const LogoPlaceholder = styled(Box)`
  ${theme({ flex: 'none', width: `${LOGO_SIZE}px`, height: `${LOGO_SIZE}px` })};
`

const ClientLogo = ({ client }) => {
  const mounted = useMounted()
  if (!mounted) return <LogoPlaceholder aria-hidden='true' />
  return (
    <Logo
      alt=''
      width={LOGO_SIZE}
      height={LOGO_SIZE}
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

const ClientLink = ({ client }) => {
  const external = isExternal(client.href)
  return (
    <a
      href={client.href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={client.cta}
      onClick={() => track(client, 'open')}
      css={theme({ alignSelf: 'flex-start', textDecoration: 'none' })}
    >
      <ArrowLinkLabel>{client.cta}</ArrowLinkLabel>
    </a>
  )
}

const ClientAction = ({ client }) => {
  if (!client.href) {
    return (
      <CopyField
        label={client.copies}
        value={client.copy}
        onCopy={() => track(client, 'copy')}
      />
    )
  }
  if (!client.desktopOnly) return <ClientLink client={client} />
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
  <Card id={client.id}>
    <Flex css={theme({ alignItems: 'center', gap: 3 })}>
      <ClientLogo client={client} />
      <Text as='h4' css={theme({ m: 0, fontWeight: 'bold', color: 'black' })}>
        {client.label}
      </Text>
    </Flex>
    <Text css={theme({ m: 0, fontSize: 1, color: 'black60' })}>
      {client.description}
    </Text>
    <Box css={theme({ mt: 'auto' })}>
      <ClientAction client={client} />
    </Box>
  </Card>
)
