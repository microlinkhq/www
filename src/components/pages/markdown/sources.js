import React from 'react'
import { Captions } from 'lucide-react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import LineBreak from 'components/elements/LineBreak'
import Text from 'components/elements/Text'
import { FileType } from 'components/icons/FileType'
import LucideIcon from 'components/icons/Lucide'
import { SOURCES } from './content'
import Caption from 'components/patterns/Caption/Caption'
import Subhead from 'components/elements/Subhead'

const SOURCE_ICON_SIZE = 40

const SourceIcon = ({ type }) =>
  type === 'youtube'
    ? (
      <LucideIcon
        icon={Captions}
        size={SOURCE_ICON_SIZE}
        color='red7'
        aria-hidden='true'
      />
      )
    : (
      <FileType type={type} size={SOURCE_ICON_SIZE} aria-hidden='true' />
      )

const SourceCard = ({ icon, title, description, href }) => (
  <Flex
    forwardedAs='li'
    css={theme({
      flexDirection: 'column',
      gap: 2,
      p: [3, 3, 4, 4],
      bg: 'white',
      borderRadius: 3,
      border: 1,
      borderColor: 'black10'
    })}
  >
    <SourceIcon type={icon} />
    <Text forwardedAs='h3' css={theme({ fontWeight: 'bold', pt: 1 })}>
      <Link href={href}>{title}</Link>
    </Text>
    <Text css={theme({ color: 'black70', fontSize: [0, 0, 1, 1] })}>
      {description}
    </Text>
  </Flex>
)

export const Sources = () => (
  <Container
    as='section'
    id='sources'
    css={theme({
      alignItems: 'center',
      width: '100%',
      maxWidth: '100%',
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 5, 5],
      bg: 'gray0',
      borderTop: 1,
      borderBottom: 1,
      borderColor: 'black05'
    })}
  >
    <Flex
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        maxWidth: layout.large,
        mx: 'auto',
        gap: 3
      })}
    >
      <Subhead css={theme({ textAlign: 'center' })}>
        PDF, Office and YouTube to Markdown,
        <LineBreak />
        <span css={theme({ color: 'orange7' })}>one request.</span>
      </Subhead>
      <Caption
        forwardedAs='p'
        css={theme({ textAlign: 'center', maxWidth: layout.normal })}
      >
        Point the url parameter at a web page, a file or a video. The request
        stays the same: markdown=true.
      </Caption>
      <Box
        forwardedAs='ul'
        role='list'
        css={theme({
          display: 'grid',
          gridTemplateColumns: ['1fr', '1fr 1fr', '1fr 1fr 1fr', '1fr 1fr 1fr'],
          gap: [3, 3, 4, 4],
          width: '100%',
          listStyle: 'none',
          p: 0,
          m: 0,
          pt: [3, 3, 4, 4]
        })}
      >
        {SOURCES.map(source => (
          <SourceCard key={source.title} {...source} />
        ))}
      </Box>
    </Flex>
  </Container>
)
