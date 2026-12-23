import { layout, theme } from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'

import { Section, SectionInner } from './primitives'

const Logo = styled('img')`
  ${({ $height }) =>
    theme({
      display: 'block',
      width: 'auto',
      height: $height,
      mx: 'auto'
    })}
`

export const CustomerThanks = ({
  customer: { name },
  website,
  logo: { src, width, height, displayHeight = '32px' },
  purpose,
  textStyle = { textAlign: 'center' }
}) => (
  <Section css={theme({ pt: 0, pb: [3, 3, 4, 4] })}>
    <SectionInner css={theme({ textAlign: 'center', maxWidth: layout.small })}>
      <Box css={theme({ pt: [3, 3, 4, 4], pb: [2, 2, 3, 3] })}>
        <Text as='a' href={website} target='_blank' rel='noopener'>
          <Logo
            src={src}
            alt={name}
            width={width}
            height={height}
            $height={displayHeight}
            loading='lazy'
            decoding='async'
          />
        </Text>
      </Box>
      <Text
        as='p'
        css={theme({
          color: 'black70',
          ...textStyle,
          maxWidth: layout.small,
          mx: 'auto'
        })}
      >
        <b>{`Thank you to the ${name} team`}</b>
        {` for letting us share their use case, and for choosing Microlink to ${purpose}.`}
      </Text>
    </SectionInner>
  </Section>
)
