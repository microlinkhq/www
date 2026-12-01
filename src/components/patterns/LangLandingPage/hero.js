import React from 'react'
import { layout, theme } from 'theme'

import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'

import { SignupLink } from 'components/patterns/SignupLink'
import Caption from 'components/patterns/Caption/Caption'

import { SECTION_MAX_WIDTH } from './shared'

const Breadcrumb = ({ items }) => (
  <Flex
    as='nav'
    aria-label='Breadcrumb'
    css={theme({
      gap: 2,
      alignItems: 'center',
      flexWrap: 'wrap',
      fontSize: [1, 1, 2, 2],
      pb: [3, 3, 4, 4],
      justifyContent: 'center'
    })}
  >
    {items.map((item, index) => (
      <Flex key={item.label} css={theme({ alignItems: 'center', gap: 2 })}>
        {index > 0 && (
          <Text as='span' css={theme({ color: 'black30' })}>
            /
          </Text>
        )}
        {item.href
          ? (
            <Link href={item.href}>{item.label}</Link>
            )
          : (
            <Text as='span' css={theme({ color: 'black60' })}>
              {item.label}
            </Text>
            )}
      </Flex>
    ))}
  </Flex>
)

export const Hero = ({ hero, breadcrumb, demo, paddingBottom }) => (
  <Container
    as='section'
    css={theme({
      alignItems: 'center',
      textAlign: 'center',
      maxWidth: '100%',
      pt: [3, 3, 4, 4],
      pb: paddingBottom,
      px: [3, 3, 4, 4]
    })}
  >
    {breadcrumb && <Breadcrumb items={breadcrumb} />}
    <Heading
      variant='unset'
      css={theme({
        maxWidth: SECTION_MAX_WIDTH,
        textAlign: 'center'
      })}
    >
      {hero.title}
    </Heading>
    <Caption
      forwardedAs='div'
      css={theme({
        pt: [3, 3, 4, 4],
        maxWidth: [layout.small, layout.small, layout.normal, layout.normal]
      })}
    >
      {hero.subtitle}
    </Caption>
    <Flex
      css={theme({
        pt: [4, 4, 5, 5],
        gap: [3, 3, 4, 4],
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: ['column', 'row', 'row', 'row'],
        fontSize: [2, 2, 3, 3]
      })}
    >
      <SignupLink cta={hero.primaryCta.cta}>{hero.primaryCta.label}</SignupLink>
      <Link href='#quickstart'>See the code</Link>
      <Link href={hero.secondaryCta.href}>{hero.secondaryCta.label}</Link>
    </Flex>
    <Flex
      css={theme({
        pt: [4, 4, 5, 5],
        width: '100%',
        maxWidth: '820px',
        mx: 'auto',
        justifyContent: 'center'
      })}
    >
      {demo}
    </Flex>
  </Container>
)
