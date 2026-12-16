import React from 'react'
import { theme } from 'theme'
import { FileText, Palette, Type } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import Input, { URL_FIELD_WIDTH } from 'components/elements/Input/Input'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { trackEvent } from 'helpers/gtag'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { unavatarDomainUrl } from 'helpers/unavatar'
import { Results } from 'components/pages/design-md/results'
import exampleLight from 'components/pages/design-md/example/light.json'
import exampleDark from 'components/pages/design-md/example/dark.json'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { useDesignMdState } from './use-design-md-state'

const HIGHLIGHTS = [
  { Icon: Palette, label: 'Colors and components' },
  { Icon: Type, label: 'Fonts and type scale' },
  { Icon: FileText, label: 'DESIGN.md for your agent' }
]

const AGENTS = {
  claudeCode: { name: 'Claude Code', domain: 'claude.ai' },
  cursor: { name: 'Cursor', domain: 'cursor.com' },
  codex: { name: 'Codex', domain: 'chatgpt.com' }
}

const AGENT_LOGO_SIZE = '0.9em'

const Agent = ({ name, domain }) => (
  <Box as='span' css={theme({ whiteSpace: 'nowrap' })}>
    <Box
      as='img'
      src={unavatarDomainUrl(domain)}
      alt=''
      decoding='async'
      css={theme({
        width: AGENT_LOGO_SIZE,
        height: AGENT_LOGO_SIZE,
        mr: 1,
        borderRadius: 1,
        verticalAlign: '-0.1em'
      })}
    />
    {name}
  </Box>
)

const CONTROL_HEIGHT = '56px'

const COLOR_SCHEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' }
]

const EXAMPLE_URL = 'https://vercel.com'
const EXAMPLE_BRANDS = { light: exampleLight, dark: exampleDark }

const EXAMPLES = [
  { label: 'stripe.com', url: 'https://stripe.com' },
  { label: 'linear.app', url: 'https://linear.app' },
  { label: 'vercel.com', url: 'https://vercel.com' }
]

export const Hero = () => {
  const {
    inputUrl,
    setInputUrl,
    inputError,
    setInputError,
    currentUrl,
    result,
    error,
    isLoading,
    skipBlurRef,
    lastSubmittedRef,
    fetchSite,
    handleBlur,
    colorScheme,
    changeColorScheme
  } = useDesignMdState()

  const submitUrl = value => {
    trackEvent('design-md generate')
    const trimmedValue = value.trim()
    const normalizedUrl = trimmedValue ? prependHttp(trimmedValue) : ''
    if (
      normalizedUrl &&
      lastSubmittedRef.current === normalizedUrl &&
      result &&
      !error
    ) {
      return
    }
    fetchSite(value)
  }

  const handleSubmit = event => {
    if (event) event.preventDefault()
    skipBlurRef.current = true
    submitUrl(inputUrl)
  }

  const handleKeyDown = event => {
    if (event.key === 'Escape') {
      skipBlurRef.current = true
      setInputUrl(currentUrl)
      event.target.blur()
    }
  }

  const handleExample = url => {
    trackEvent('design-md generate')
    skipBlurRef.current = true
    fetchSite(url)
  }

  const trimmedInput = inputUrl.trim()

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Box id='input' css={theme({ width: '100%', minWidth: 0 })}>
        <Heading>DESIGN.md Generator</Heading>
        <Caption
          forwardedAs='h2'
          css={theme({
            pt: [3, 3, 4, 4],
            px: [4, 0]
          })}
        >
          Read any site’s colors, type, components and spacing, and save them as
          a DESIGN.md for <Agent {...AGENTS.claudeCode} />,{' '}
          <Agent {...AGENTS.cursor} /> or <Agent {...AGENTS.codex} />.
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
                id='design-md-url'
                autoFocus
                labelCss={{
                  width: [
                    '100%',
                    URL_FIELD_WIDTH,
                    URL_FIELD_WIDTH,
                    URL_FIELD_WIDTH
                  ]
                }}
                css={theme({
                  fontSize: 2,
                  width: '100%'
                })}
                iconComponent={
                  <InputIcon.Microlink
                    url={trimmedInput ? prependHttp(trimmedInput) : undefined}
                  />
                }
                aria-invalid={Boolean(inputError)}
                label='Domain'
                autoCapitalize='none'
                autoComplete='url'
                autoCorrect='off'
                inputMode='url'
                name='url'
                example='stripe.com'
                spellCheck={false}
                type='text'
                value={inputUrl}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                onChange={event => {
                  if (inputError) setInputError('')
                  setInputUrl(event.target.value)
                }}
              />
            </Box>
            <Flex
              css={theme({
                mt: [3, 3, 0, 0],
                ml: [0, 2, 2, 2],
                alignSelf: ['center', 'center', 'stretch', 'stretch'],
                height: [CONTROL_HEIGHT, CONTROL_HEIGHT, 'auto', 'auto'],
                justifyContent: 'center',
                '& > [role=radiogroup]': { height: '100%' },
                '& [role=radio]': {
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center'
                }
              })}
            >
              <SegmentedControl
                name='Color scheme'
                options={COLOR_SCHEMES}
                value={colorScheme}
                onChange={changeColorScheme}
              />
            </Flex>
            <Button
              type='submit'
              css={theme({
                mt: [3, 3, 0, 0],
                ml: [0, 2, 2, 2],
                width: ['100%', 'auto']
              })}
              loading={isLoading}
            >
              Generate
            </Button>
          </Flex>
        </Flex>

        {inputError && (
          <Text
            as='p'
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
          path='/tools/design-md'
          onPick={handleExample}
        />
      </Box>

      {error && (
        <ToolError
          framed
          error={error}
          onRetry={() => submitUrl(inputUrl || currentUrl)}
          fallback={error.message || "We couldn't read this site's design."}
          source='design-md'
        />
      )}

      {result && <Results brand={result.brand} url={result.url} />}
      {!result && !error && !isLoading && !currentUrl && (
        <Results
          brand={EXAMPLE_BRANDS[colorScheme]}
          url={EXAMPLE_URL}
          isExample
        />
      )}
    </Box>
  )
}
