import { theme, transition } from 'theme'
import { ArrowUpRight } from 'lucide-react'
import LucideIcon from 'components/icons/Lucide'
import styled from 'styled-components'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import { UNAVATAR_FALLBACK, UNAVATAR_TOKEN } from 'helpers/unavatar'
import React from 'react'

import { hostnameOf } from './listings'

const LOGO_SIZE = 32

const logoUrl = hostname =>
  `https://unavatar.io/domain/${hostname}?token=${UNAVATAR_TOKEN}&fallback=${UNAVATAR_FALLBACK}`

const hideBrokenLogo = event => {
  event.currentTarget.style.visibility = 'hidden'
}

const CardLink = styled(Link)`
  transition: border-color ${transition.medium}, box-shadow ${transition.medium},
    transform ${transition.medium};

  @media (prefers-reduced-motion: no-preference) {
    @media (hover: hover) and (pointer: fine) {
      &:hover {
        transform: translateY(-1px);
      }
    }
  }

  > a {
    ${theme({ p: 3, gap: 3 })};
    display: flex;
    align-items: flex-start;
    flex: 1;
    min-width: 0;
  }
`

const Logo = styled('img')`
  ${theme({ borderRadius: 2, flexShrink: 0 })};
`

const ListingCard = ({ listing }) => {
  const hostname = hostnameOf(listing.url)
  return (
    <Flex as='li' css={theme({ minWidth: 0 })}>
      <CardLink
        href={listing.url}
        externalIcon={false}
        css={theme({
          display: 'flex',
          width: '100%',
          minWidth: 0,
          bg: 'white',
          color: 'black',
          border: 1,
          borderColor: 'black10',
          borderRadius: 3,
          boxShadow: 1,
          textDecoration: 'none',
          '&:hover': { borderColor: 'black20', boxShadow: 3 }
        })}
      >
        <Logo
          src={logoUrl(hostname)}
          alt=''
          width={LOGO_SIZE}
          height={LOGO_SIZE}
          loading='lazy'
          decoding='async'
          onError={hideBrokenLogo}
        />
        <Flex
          css={theme({ flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 })}
        >
          <Text
            as='h3'
            css={theme({
              color: 'black',
              fontWeight: 'bold',
              fontSize: 1,
              m: 0
            })}
          >
            {listing.name}
          </Text>
          <Text css={theme({ color: 'black60', fontSize: 0, lineHeight: 1 })}>
            {listing.description}
          </Text>
          <Text
            css={theme({
              color: 'black50',
              fontFamily: 'mono',
              fontSize: 0,
              pt: 1,
              overflowWrap: 'anywhere'
            })}
          >
            {hostname}
          </Text>
        </Flex>
        <LucideIcon
          icon={ArrowUpRight}
          size={1}
          aria-hidden='true'
          color='black40'
        />
      </CardLink>
    </Flex>
  )
}

export default ListingCard
