import React from 'react'
import { theme } from 'theme'

import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'

import { LANGUAGES } from './languages'

export const LangLandingsNav = ({ path, current, label, accent }) => {
  const siblings = LANGUAGES.filter(({ lang }) => lang !== current)

  return (
    <Flex
      as='nav'
      aria-label={label}
      css={theme({
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        columnGap: [3, 3, 2, 2],
        rowGap: 2,
        fontSize: 1,
        color: 'black60'
      })}
    >
      <Text as='span' css={theme({ fontSize: 'inherit' })}>
        {`${label}:`}
      </Text>
      {siblings.map(({ lang, label: langLabel }, index) => (
        <Flex key={lang} css={theme({ alignItems: 'center', gap: 2 })}>
          {index > 0 && (
            <Text
              as='span'
              aria-hidden='true'
              css={theme({
                display: ['none', 'none', 'inline', 'inline'],
                fontSize: 'inherit',
                color: 'black30'
              })}
            >
              ·
            </Text>
          )}
          <Link href={`${path}/${lang}`} style={{ color: accent }}>
            {langLabel}
          </Link>
        </Flex>
      ))}
    </Flex>
  )
}
