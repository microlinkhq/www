import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { focusRing } from 'components/elements/field-chrome'
import {
  CopyStatusIcon,
  useCopyField
} from 'components/pages/integrations/copy-field'
import { SETUP_PROMPT } from 'helpers/agent-setup'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { breakpoints, colors, theme } from 'theme'

const FIRST_OF_SECOND_COLUMN = 51

const List = styled.ol`
  ${theme({
    m: 0,
    p: 0,
    width: '100%',
    columnCount: [1, 1, 2, 2],
    columnGap: [4, 4, 5, 5]
  })};
  list-style: none;

  > li {
    break-inside: avoid;
  }

  @media (min-width: ${breakpoints[1]}) {
    > li:nth-child(${FIRST_OF_SECOND_COLUMN}) {
      break-before: column;
    }
  }
`

const Row = styled.button`
  ${theme({
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    width: '100%',
    m: 0,
    px: 2,
    py: 1,
    border: 0,
    borderRadius: 2,
    bg: 'transparent',
    color: 'black',
    textAlign: 'left',
    fontFamily: 'sans',
    fontSize: [0, 0, 1, 1],
    fontWeight: 'normal'
  })};
  min-height: 32px;
  overflow-wrap: anywhere;
  cursor: pointer;
  touch-action: manipulation;

  > span:last-child {
    opacity: 0;
  }

  &:hover,
  &:focus-visible {
    ${theme({ bg: 'pinky', color: 'link' })};
  }

  &:hover > span:last-child,
  &:focus-visible > span:last-child,
  &[data-copied='true'] > span:last-child {
    opacity: 1;
  }

  @media (hover: none) {
    > span:last-child {
      opacity: 1;
    }
  }

  &:focus-visible {
    outline: none;
    box-shadow: ${focusRing(colors.link)};
  }
`

const toPrompt = useCase => `${SETUP_PROMPT}\n\nThen, ${useCase}`

const UseCase = ({ number, text }) => {
  const [copied, copy] = useCopyField({ value: toPrompt(text) })
  return (
    <Box as='li'>
      <Row
        type='button'
        aria-label={`${number}. ${text}. Copy prompt`}
        data-copied={copied}
        onClick={copy}
      >
        <Text
          as='span'
          css={theme({
            flex: 1,
            minWidth: 0,
            fontSize: 'inherit',
            fontWeight: 'normal',
            lineHeight: 1
          })}
        >
          {number}. {text}
        </Text>
        <CopyStatusIcon copied={copied} />
      </Row>
      <span role='status' aria-live='polite' css={visuallyHiddenCss}>
        {copied ? `Copied: ${text}` : ''}
      </span>
    </Box>
  )
}

export const UseCaseList = ({ useCases }) => (
  <List>
    {useCases.map((text, index) => (
      <UseCase key={text} number={index + 1} text={text} />
    ))}
  </List>
)
