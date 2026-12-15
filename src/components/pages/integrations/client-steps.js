import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { RichText } from './rich-text'

const Step = ({ text }) => (
  <Box as='li' css={theme({ mt: 3, pl: 2 })}>
    <RichText>{text}</RichText>
  </Box>
)

export const ClientSteps = ({ client }) => (
  <Container
    as='section'
    id='steps'
    css={theme({
      alignItems: 'flex-start',
      maxWidth: layout.normal,
      py: SECTION_VERTICAL_SPACING,
      px: 4,
      borderTop: 1,
      borderTopColor: 'black05'
    })}
  >
    <Subhead css={theme({ textAlign: 'left' })}>Set it up</Subhead>
    <Text css={theme({ mt: 3, fontSize: 1, color: 'black60' })}>
      Covers {client.covers}.
    </Text>
    <Box
      as='ol'
      css={theme({
        m: 0,
        mt: 2,
        pl: 4,
        width: '100%',
        color: 'black80',
        fontFamily: 'sans',
        fontSize: [1, 1, 2, 2],
        lineHeight: 2,
        textAlign: 'left'
      })}
    >
      {client.steps.map(text => (
        <Step key={text} text={text} />
      ))}
    </Box>
    {client.notes.map(note => (
      <Text
        key={note}
        css={theme({ mt: 3, fontSize: 1, color: 'black60', lineHeight: 2 })}
      >
        <RichText>{note}</RichText>
      </Text>
    ))}
  </Container>
)
