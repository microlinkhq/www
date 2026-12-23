import { layout, theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import { Eyebrow } from './chrome'
import { ACCENT } from './customers'
import { Section, SectionInner } from './primitives'
import { WhyCard } from './WhyCards'

export const CustomerReasons = ({ title, reasons, spacing, children }) => (
  <Section css={theme({ ...spacing })}>
    <SectionInner>
      <Box css={theme({ pb: [4, 4, 5, 5], maxWidth: layout.large })}>
        <Eyebrow accent={ACCENT} css={theme({ pb: 2, display: 'block' })}>
          Why Microlink
        </Eyebrow>
        <Subhead css={theme({ textAlign: 'left' })}>{title}</Subhead>
        <Text as='p' css={theme({ pt: [3, 3, 4, 4] })}>
          {children}
        </Text>
      </Box>

      <Flex
        css={theme({
          gap: 3,
          flexDirection: 'column',
          alignItems: 'stretch'
        })}
      >
        {reasons.map((reason, index) => (
          <WhyCard
            key={reason.kicker}
            accent={ACCENT}
            number={index + 1}
            {...reason}
          />
        ))}
      </Flex>
    </SectionInner>
  </Section>
)
