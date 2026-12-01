import { layout, SECTION_VERTICAL_SPACING, shadows, theme } from 'theme'
import React from 'react'

import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import ArrowLink from 'components/patterns/ArrowLink'
import Caption from 'components/patterns/Caption/Caption'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'

import { HERO_LAYOUT, INITIAL_PLACEHOLDER_URL } from './shared'

export const CopyPastePreview = ({ data }) => (
  <Container
    as='section'
    id='copy-paste-preview'
    css={theme({
      alignItems: 'center',
      maxWidth: '100%',
      py: SECTION_VERTICAL_SPACING,
      px: [3, 4, 5, 5]
    })}
  >
    <Flex
      css={theme({
        width: '100%',
        maxWidth: HERO_LAYOUT.maxWidth,
        mx: 'auto',
        flexDirection: ['column', 'column', 'row', 'row'],
        alignItems: 'center',
        justifyContent: 'center',
        gap: [4, 4, 5, HERO_LAYOUT.gap[3]]
      })}
    >
      <Flex
        css={theme({
          width: ['100%', '100%', '50%', '50%'],
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: ['center', 'center', 'flex-start', 'flex-start']
        })}
      >
        <Subhead
          variant='gradient'
          css={theme({
            textAlign: ['center', 'center', 'left', 'left'],
            width: '100%'
          })}
        >
          Copy. Paste. Preview.
        </Subhead>
        <Caption
          forwardedAs='div'
          css={theme({
            pt: [3, 3, 4, 4],
            maxWidth: layout.normal,
            textAlign: ['center', 'center', 'left', 'left']
          })}
        >
          One API call returns every piece of metadata you need — title,
          description, image, logo, palette. Map those fields to your own
          components — Slack hero cards, Telegram bubbles, iOS notifications,
          WhatsApp chat previews — all from the same payload.
        </Caption>
        <Flex
          css={theme({
            pt: [3, 3, 4, 4],
            fontSize: [2, 2, 3, 3],
            flexDirection: ['column', 'row', 'row', 'row'],
            alignItems: 'center',
            justifyContent: ['center', 'center', 'flex-start', 'flex-start'],
            gap: [3, 4, 4, 4]
          })}
        >
          <ArrowLink href='/integrations/builder'>
            Build a component visually
          </ArrowLink>
        </Flex>
      </Flex>
      <Flex
        css={[
          theme({
            width: ['100%', '100%', '50%', '50%'],
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            pt: [0, 0, 2, 2],
            pb: [2, 2, 4, 4],
            px: [0, 0, 0, 0]
          }),
          {
            '& > div, & > div > div:first-child': {
              width: '100%'
            },
            '& > div > div:first-child': {
              boxShadow: `${shadows[4]}`
            }
          }
        ]}
      >
        <MultiCodeEditorInteractive
          height={220}
          mqlCode={{ url: data?.url || INITIAL_PLACEHOLDER_URL }}
        />
      </Flex>
    </Flex>
  </Container>
)
