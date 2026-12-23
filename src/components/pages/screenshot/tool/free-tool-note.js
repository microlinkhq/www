import { layout, theme } from 'theme'
import React from 'react'

import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'

import Caption from 'components/patterns/Caption/Caption'

const DEFAULT_ANSWER = (
  <>
    This tool runs on <b>Microlink's</b>{' '}
    <Link href='/screenshot'>screenshot API</Link>, the same infrastructure
    processing millions of screenshots per week for paying customers. You get
    enterprise performance at no cost.
  </>
)

const SPACING = {
  compact: { pt: [3, 3, 4, 4], px: [1, 1, 3, 3], pb: [3, 3, 4, 4] },
  roomy: { pt: [4, 4, 5, 5], px: [1, 1, 3, 3] }
}

export const FreeToolNote = ({
  question = 'Wondering how we deliver this quality for free?',
  spacing = 'compact',
  children = DEFAULT_ANSWER
}) => (
  <Caption
    css={theme({
      ...SPACING[spacing],
      maxWidth: layout.large
    })}
  >
    <Text css={theme({ fontSize: 3, color: 'black' })}>{question}</Text>
    <Text css={theme({ fontSize: 2, color: 'black80', lineHeight: 2, mt: 2 })}>
      {children}
    </Text>
  </Caption>
)
