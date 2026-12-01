import { colors, layout, space, theme, accentIcon, accentTile } from 'theme'
import { Button } from 'components/elements/Button/Button'
import ArrowLink from 'components/patterns/ArrowLink'
import Caption from 'components/patterns/Caption/Caption'
import LucideIcon from 'components/icons/Lucide'
import Heading from 'components/elements/Heading'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import React from 'react'

import { getSkillCategory, getSkillIcon } from './catalog'
import { HERO_ICON_TILE_SIZE } from './constants'

const SCROLL_EDGE_SHADOW = {
  backgroundImage: `linear-gradient(to left, ${colors.white} 50%, transparent), linear-gradient(to left, ${colors.black20}, transparent)`,
  backgroundAttachment: 'local, scroll',
  backgroundPosition: 'right',
  backgroundRepeat: 'no-repeat',
  backgroundSize: `${space[4]} 100%, ${space[3]} 100%`
}

const Breadcrumb = ({ category }) => (
  <Flex
    as='nav'
    aria-label='Breadcrumb'
    css={theme({ alignItems: 'center', gap: 2, fontSize: 1 })}
  >
    <Link href='/skills'>Skills</Link>
    <Text
      as='span'
      aria-hidden='true'
      css={theme({ color: 'black30', fontSize: 1 })}
    >
      /
    </Text>
    <Link href={`/skills#${category.id}`}>{category.title}</Link>
  </Flex>
)

const SkillIcon = ({ slug, category }) => (
  <Flex
    aria-hidden='true'
    css={theme({
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      width: HERO_ICON_TILE_SIZE,
      height: HERO_ICON_TILE_SIZE,
      borderRadius: 4,
      bg: accentTile(category.accent)
    })}
  >
    <LucideIcon
      icon={getSkillIcon(slug, category.icon)}
      size={[2, 2, 3, 3]}
      color={accentIcon(category.accent)}
    />
  </Flex>
)

const InstallCommand = ({ command, onCopy }) => (
  <Flex
    id='installation'
    css={theme({
      flexDirection: ['column', 'column', 'row', 'row'],
      alignItems: ['stretch', 'stretch', 'center', 'center'],
      gap: 3,
      width: ['100%', '100%', 'auto', 'auto'],
      maxWidth: '100%',
      p: 2,
      bg: 'white',
      border: 1,
      borderColor: 'black10',
      borderRadius: 4,
      boxShadow: 1
    })}
  >
    <Text
      as='code'
      role='group'
      aria-label='Install command'
      tabIndex={0}
      css={theme({
        minWidth: 0,
        p: 2,
        color: 'black80',
        fontFamily: 'mono',
        fontSize: [0, 0, 1, 1],
        lineHeight: 2,
        whiteSpace: 'nowrap',
        overflowX: 'auto',
        ...SCROLL_EDGE_SHADOW,
        '&:focus-visible': {
          outline: '2px solid',
          outlineColor: 'link',
          outlineOffset: '-2px'
        }
      })}
    >
      {command}
    </Text>
    <Button
      type='button'
      aria-label='Copy install command'
      onClick={onCopy}
      data-event-location='Skill Hero'
      data-event-name='Copy install command'
    >
      Copy
    </Button>
  </Flex>
)

const SourceLinks = ({ links }) => (
  <Flex css={theme({ columnGap: 4, rowGap: 2, flexWrap: 'wrap' })}>
    {links.map(({ href, label }) => (
      <ArrowLink
        key={href}
        href={href}
        css={theme({ fontSize: 1 })}
        prefetch={false}
        isInternal={false}
      >
        {label}
      </ArrowLink>
    ))}
  </Flex>
)

const SkillHero = ({ slug, title, lead, command, onCopyCommand, links }) => {
  const category = getSkillCategory(slug)

  return (
    <Flex
      as='section'
      css={theme({
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: [3, 3, 4, 4],
        pb: [3, 3, 4, 4],
        width: '100%'
      })}
    >
      <Breadcrumb category={category} />
      <Flex css={theme({ flexDirection: 'column', gap: 3, width: '100%' })}>
        <Flex
          css={theme({
            flexDirection: ['column', 'column', 'row', 'row'],
            alignItems: ['flex-start', 'flex-start', 'center', 'center'],
            gap: 3
          })}
        >
          <SkillIcon slug={slug} category={category} />
          <Heading
            variant={null}
            css={theme({ minWidth: 0, maxWidth: '100%', textAlign: 'left' })}
          >
            {title}
          </Heading>
        </Flex>
        {lead && (
          <Caption
            forwardedAs='p'
            css={theme({
              maxWidth: layout.normal,
              color: 'black60',
              textAlign: 'left'
            })}
          >
            {lead}
          </Caption>
        )}
      </Flex>
      <InstallCommand command={command} onCopy={onCopyCommand} />
      {links.length > 0 && <SourceLinks links={links} />}
    </Flex>
  )
}

export default SkillHero
