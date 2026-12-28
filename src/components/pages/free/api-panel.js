import React from 'react'

import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { useCopiedFlag } from 'components/hook/use-copied-flag'
import ArrowLink from 'components/patterns/ArrowLink'
import { SignupLink } from 'components/patterns/SignupLink'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import { whenCopied } from 'helpers/copy-text'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { theme } from 'theme'

import { TOUCH_LINK } from './touch-link'

const EDITOR_HEIGHT = 200
const COPY_BUTTON_MIN_WIDTH = '168px'

const Fields = ({ fields }) => (
  <Flex
    css={theme({ alignItems: 'baseline', flexWrap: 'wrap', gap: 2, pb: 3 })}
  >
    <Text as='span' css={theme({ fontSize: 0, color: 'black60' })}>
      Returns
    </Text>
    <Flex
      as='ul'
      aria-label='Returned fields'
      css={theme({ flexWrap: 'wrap', gap: 1, m: 0, p: 0, listStyle: 'none' })}
    >
      {fields.map(field => (
        <Text
          as='li'
          key={field}
          css={theme({
            px: 2,
            fontFamily: 'mono',
            fontSize: 0,
            lineHeight: 2,
            color: 'black80',
            bg: 'white',
            border: 1,
            borderColor: 'black10',
            borderRadius: 2
          })}
        >
          {field}
        </Text>
      ))}
    </Flex>
  </Flex>
)

const CopyPrompt = ({ label, prompt }) => {
  const [copied, markCopied] = useCopiedFlag()

  return (
    <>
      <Button
        type='button'
        aria-label={`Copy the ${label} prompt for your agent`}
        onClick={() => whenCopied(prompt, markCopied)}
        css={theme({ minWidth: COPY_BUTTON_MIN_WIDTH })}
      >
        {copied ? 'Copied' : 'Copy prompt'}
      </Button>
      <span role='status' aria-live='polite' css={visuallyHiddenCss}>
        {copied ? `Copied the ${label} prompt` : ''}
      </span>
    </>
  )
}

const Example = ({ label, request, code }) => (
  <Box
    css={theme({
      minWidth: 0,
      '& > div, & > div > div:first-child': { width: '100%' }
    })}
  >
    {request
      ? (
        <MultiCodeEditorInteractive height={EDITOR_HEIGHT} mqlCode={request} />
        )
      : (
        <CodeEditor autoHeight language='javascript' title={`${label}.js`}>
          {code}
        </CodeEditor>
        )}
  </Box>
)

export const ApiPanel = ({ label, href, fields, request, code, prompt }) => (
  <Box
    css={theme({
      p: [3, 3, 4, 4],
      mb: [3, 3, 4, 4],
      bg: 'pinky',
      border: 1,
      borderColor: 'pinkest',
      borderRadius: 4
    })}
  >
    <Fields fields={fields} />
    <Example label={label} request={request} code={code} />
    <Flex
      css={theme({ pt: 3, gap: 3, flexWrap: 'wrap', alignItems: 'center' })}
    >
      <CopyPrompt label={label} prompt={prompt} />
      <ArrowLink href={href} css={theme(TOUCH_LINK)}>
        See the {label} API
      </ArrowLink>
      <SignupLink
        component={ArrowLink}
        cta='free:api-panel'
        css={theme(TOUCH_LINK)}
      >
        Get your free API key
      </SignupLink>
    </Flex>
  </Box>
)
