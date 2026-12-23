import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'
import { Code } from 'lucide-react'
import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import ArrowLink from 'components/patterns/ArrowLink'
import Caption from 'components/patterns/Caption/Caption'
import { SectionIcon } from 'components/patterns/Tools/marketing/cards'

export const ApiDocsCard = ({
  icon = Code,
  title,
  description,
  guideHref = '/docs/guides/screenshot',
  linkLabel = 'Getting started',
  linkFontSize
}) => (
  <Container
    as='section'
    id='api-docs'
    css={theme({
      alignItems: 'center',
      maxWidth: [layout.normal, layout.normal, layout.large, layout.large],
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Box
      css={theme({
        width: '100%',
        p: [3, 4],
        borderRadius: 3,
        textAlign: 'center'
      })}
    >
      <Flex
        css={theme({
          justifyContent: 'center',
          pb: 4
        })}
      >
        <SectionIcon icon={icon} />
      </Flex>
      <Subhead>{title}</Subhead>
      <Caption css={theme({ pt: 3, maxWidth: layout.normal, mx: 'auto' })}>
        {description}
      </Caption>
      <Flex
        css={theme({
          pt: [3, 3, 4, 4],
          justifyContent: 'center',
          gap: 3,
          flexWrap: 'wrap',
          fontSize: linkFontSize
        })}
      >
        <ArrowLink href={guideHref}>{linkLabel}</ArrowLink>
      </Flex>
    </Box>
  </Container>
)
