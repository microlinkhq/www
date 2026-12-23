import React from 'react'
import styled from 'styled-components'
import { borders, colors, layout, radii, theme, transition } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

const CLIENTS = [
  {
    name: 'Community',
    description: 'Fan engagement platform',
    url: 'https://community.com',
    logo: { src: '/images/clients/community.com.png', alt: 'Community' }
  },
  {
    name: 'Impact',
    description: 'Partnership management',
    url: 'https://impact.com',
    logo: { src: '/images/clients/impact.com.png', alt: 'Impact' }
  },
  {
    name: 'Mirror',
    description: 'Web3 publishing platform',
    url: 'https://mirror.xyz',
    logo: { src: '/images/clients/mirror.xyz.png', alt: 'Mirror' }
  },
  {
    name: 'Padlet',
    description: 'Visual collaboration tool',
    url: 'https://padlet.com',
    logo: { src: '/images/clients/padlet.com.png', alt: 'Padlet' }
  },
  {
    name: 'SkedSocial',
    description: 'Marketing platform',
    url: 'https://skedsocial.com',
    logo: { src: '/images/clients/skedsocial.com.png', alt: 'Sked Social' }
  }
]

const ClientLogo = styled(Flex)`
  ${theme({ textDecoration: 'none' })};
  color: inherit;

  @media (prefers-reduced-motion: no-preference) {
    @media (hover: hover) and (pointer: fine) {
      transition: transform ${transition.short};

      &:hover {
        transform: translateY(-1px);
      }
    }
  }

  &:focus-visible {
    outline: ${borders[2]} ${colors.link};
    outline-offset: ${radii[1]};
    border-radius: ${radii[3]};
  }
`

export const ClientsRow = ({ width }) => (
  <Flex
    css={theme({
      pt: [3, 3, 4, 4],
      px: [3, 4, 4, 0],
      flexWrap: ['wrap', 'wrap', 'nowrap', 'nowrap'],
      justifyContent: 'center',
      alignItems: 'center',
      gap: [4, 4, 5, 5],
      maxWidth: layout.large,
      width
    })}
  >
    {CLIENTS.map(({ name, description, logo, url }) => (
      <ClientLogo
        as='a'
        key={name}
        href={url}
        target='_blank'
        rel='noopener noreferrer'
        aria-label={`Visit ${name}`}
        css={theme({
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1
        })}
      >
        <Box css={theme({ color: 'black' })}>
          <img
            src={logo.src}
            alt={logo.alt}
            width='28'
            height='28'
            aria-hidden='true'
          />
        </Box>
        <Text
          css={theme({
            fontWeight: 'bold',
            fontSize: 1,
            color: 'black'
          })}
        >
          {name}
        </Text>
        <Text
          css={theme({ fontSize: 0, color: 'black80', textAlign: 'center' })}
        >
          {description}
        </Text>
      </ClientLogo>
    ))}
  </Flex>
)
