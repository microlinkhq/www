import React from 'react'
import { theme } from 'theme'
import { Image, LockOpen, Tags } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import Input, { URL_FIELD_WIDTH } from 'components/elements/Input/Input'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { BrandLogos } from 'components/patterns/BrandName/tree'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { InspectPlaceholder, InspectResult } from '../result'
import { EXAMPLES, TOOL_PATH } from '../shared'
import { useLinkedInInspectorState } from './use-linkedin-inspector-state'

const HIGHLIGHTS = [
  { Icon: Image, label: 'The LinkedIn card' },
  { Icon: Tags, label: 'og tag checks' },
  { Icon: LockOpen, label: 'No LinkedIn login' }
]

export const Hero = () => {
  const {
    inputUrl,
    inputError,
    currentUrl,
    result,
    error,
    isLoading,
    handleSubmit,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleExample,
    retry
  } = useLinkedInInspectorState()

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Heading>
        <BrandLogos>LinkedIn Post Inspector</BrandLogos>
      </Heading>
      <Caption forwardedAs='h2' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
        <BrandLogos>
          Paste a URL. See the card LinkedIn will draw for it and which og tags
          are missing. No LinkedIn account needed.
        </BrandLogos>
      </Caption>

      <ToolHighlights items={HIGHLIGHTS} />

      <Flex
        css={theme({
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          minWidth: 0
        })}
      >
        <Flex
          as='form'
          css={theme({
            mt: [2, 2, 3, 3],
            pt: [3, 3, 4, 4],
            pb: 2,
            mx: [0, 0, 'auto', 'auto'],
            width: ['100%', 'auto'],
            maxWidth: '100%',
            justifyContent: 'center',
            flexDirection: ['column', 'column', 'row', 'row']
          })}
          onSubmit={handleSubmit}
        >
          <Box css={theme({ width: ['100%', 'auto'] })}>
            <Input
              id='inspect-url'
              autoFocus
              labelCss={{
                width: [
                  '100%',
                  URL_FIELD_WIDTH,
                  URL_FIELD_WIDTH,
                  URL_FIELD_WIDTH
                ]
              }}
              css={theme({ fontSize: 2, width: '100%' })}
              iconComponent={<InputIcon />}
              aria-invalid={Boolean(inputError)}
              aria-describedby={inputError ? 'inspect-url-error' : undefined}
              label='URL'
              autoCapitalize='none'
              autoComplete='url'
              autoCorrect='off'
              inputMode='url'
              name='url'
              example='example.com/blog/post'
              spellCheck={false}
              type='text'
              value={inputUrl}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              onChange={handleChange}
            />
          </Box>
          <Button
            type='submit'
            css={theme({
              mt: [3, 3, 0, 0],
              ml: [0, 2, 2, 2],
              width: ['100%', 'auto']
            })}
            loading={isLoading}
          >
            Inspect
          </Button>
        </Flex>
      </Flex>

      {inputError && (
        <Text
          as='p'
          id='inspect-url-error'
          role='alert'
          css={theme({
            mt: 1,
            color: 'red8',
            fontSize: 1,
            textAlign: 'center'
          })}
        >
          {inputError}
        </Text>
      )}

      <ToolExamples
        examples={EXAMPLES}
        path={TOOL_PATH}
        onPick={handleExample}
      />

      {error && (
        <ToolError
          framed
          error={error}
          onRetry={retry}
          source='linkedin-post-inspector'
        />
      )}

      <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
        {isLoading && 'Reading the tags…'}
        {result && 'Inspection ready.'}
      </Box>

      {isLoading && <InspectPlaceholder />}

      {result && (
        <InspectResult data={result} inspectedUrl={prependHttp(currentUrl)} />
      )}
    </Box>
  )
}
