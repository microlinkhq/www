import React from 'react'
import { Check as CheckIcon } from 'lucide-react'
import { colors, layout, theme } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import { SignupLink } from 'components/patterns/SignupLink'
import Caption from 'components/patterns/Caption/Caption'
import { LangLandingsNav } from 'components/patterns/LangLandings'

import { SectionContainer } from './shared'

export const FinalCta = ({ cta, langs, current, accent }) => (
  <SectionContainer id='get-started'>
    <Flex
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        maxWidth: layout.normal,
        mx: 'auto'
      })}
    >
      <Subhead
        css={theme({
          textAlign: 'center'
        })}
      >
        {cta.title}
      </Subhead>
      <Caption
        forwardedAs='div'
        css={theme({
          pt: [3, 3, 4, 4],
          maxWidth: [layout.small, layout.small, layout.normal, layout.normal],
          textAlign: 'center'
        })}
      >
        {cta.caption}
      </Caption>
      <Flex
        css={theme({
          pt: [4, 4, 5, 5],
          gap: [3, 3, 4, 4],
          flexDirection: ['column', 'column', 'row', 'row'],
          alignItems: 'center',
          fontSize: ['24px', '28px', '30px', '32px']
        })}
      >
        <SignupLink cta={cta.primary.cta}>{cta.primary.label}</SignupLink>
        {cta.secondary && (
          <Box css={theme({ fontSize: [2, 2, 3, 3] })}>
            <Link href={cta.secondary.href}>{cta.secondary.label}</Link>
          </Box>
        )}
      </Flex>
      <Flex
        css={theme({
          pt: [4, 4, 5, 5],
          gap: [3, 3, 4, 4],
          flexWrap: 'wrap',
          justifyContent: 'center'
        })}
      >
        {cta.badges.map(label => (
          <Flex
            key={label}
            css={theme({
              alignItems: 'center',
              gap: 1,
              color: 'black80',
              fontSize: [0, 0, 1, 1]
            })}
          >
            <CheckIcon size={16} color={colors.close} />
            <Text as='span'>{label}</Text>
          </Flex>
        ))}
      </Flex>
      <Box css={theme({ pt: [4, 4, 5, 5] })}>
        <LangLandingsNav
          langs={langs}
          current={current}
          label='Also available for'
          accent={accent}
        />
      </Box>
    </Flex>
  </SectionContainer>
)
