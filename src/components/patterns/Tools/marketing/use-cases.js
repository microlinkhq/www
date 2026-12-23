import { colors, layout, space, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'
import { ArrowRight } from 'lucide-react'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import Caption from 'components/patterns/Caption/Caption'

const UseCaseList = ({ items, arrowColor, children }) => (
  <Box
    as='ul'
    css={{
      padding: 0,
      margin: 0,
      listStyle: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: space[2]
    }}
  >
    {items.map(item => (
      <Flex
        key={item}
        as='li'
        css={{
          alignItems: 'baseline',
          gap: space[2]
        }}
      >
        <ArrowRight
          size={12}
          color={arrowColor}
          css={{ flexShrink: 0, position: 'relative', top: 1 }}
        />
        <Text
          css={theme({
            fontSize: 1,
            color: 'black60',
            lineHeight: 2
          })}
        >
          {item}
        </Text>
      </Flex>
    ))}
    {children}
  </Box>
)

const LinkAfterList = ({ items, link }) => (
  <>
    <UseCaseList items={items} />
    {link && (
      <Box css={theme({ pt: 3 })}>
        <Link href={link.href} aria-label={link.alt}>
          {link.text}
        </Link>
      </Box>
    )}
  </>
)

const LinkInList = ({ items, link }) => (
  <UseCaseList items={items} arrowColor={colors.link}>
    <Flex css={theme({ pt: 3, justifyContent: 'flex-start' })}>
      <Link alt={link.alt} href={link.href}>
        {link.text}
      </Link>
    </Flex>
  </UseCaseList>
)

const CardText = ({ content }) => (
  <Text css={theme({ fontSize: 1, color: 'black60', lineHeight: 2 })}>
    {content}
  </Text>
)

const CARD_CONTENTS = {
  'after-list': LinkAfterList,
  'in-list': LinkInList
}

export const UseCases = ({
  title,
  caption,
  captionMaxWidth = layout.small,
  captionPx,
  linkPlacement = 'after-list',
  useCases
}) => {
  const CardContent = CARD_CONTENTS[linkPlacement]

  return (
    <Container
      as='section'
      id='use-cases'
      css={theme({
        alignItems: 'center',
        maxWidth: [layout.normal, layout.normal, layout.large, layout.large],
        py: SECTION_VERTICAL_SPACING
      })}
    >
      <Subhead variant='gradient'>{title}</Subhead>
      <Caption
        css={theme({
          pt: [3, 3, 4, 4],
          px: captionPx,
          maxWidth: captionMaxWidth
        })}
      >
        {caption}
      </Caption>
      <Box
        css={theme({
          display: 'grid',
          gridTemplateColumns: ['1fr', '1fr', '1fr 1fr 1fr', '1fr 1fr 1fr'],
          gap: 3,
          pt: [4, 4, 5, 5],
          width: '100%'
        })}
      >
        {useCases.map(({ title, items, link, content }) => (
          <Box
            key={title}
            css={theme({
              p: 4,
              border: 1,
              borderColor: 'black10',
              borderRadius: 3,
              bg: 'white'
            })}
          >
            <Caps
              as='h3'
              css={theme({ fontWeight: 'bold', pb: 3, fontSize: 1 })}
            >
              {title}
            </Caps>
            {content
              ? (
                <CardText content={content} />
                )
              : (
                <CardContent items={items} link={link} />
                )}
          </Box>
        ))}
      </Box>
    </Container>
  )
}
