import React from 'react'
import { theme } from 'theme'
import { FileText, Palette, Type } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { trackEvent } from 'helpers/gtag'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { CURSOR_LOGO } from 'helpers/agent-clients'
import { unavatarDomainUrl } from 'helpers/unavatar'
import { Results } from 'components/pages/design-md/results'
import exampleLight from 'components/pages/design-md/example/light.json'
import exampleDark from 'components/pages/design-md/example/dark.json'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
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
  cursor: { name: 'Cursor', domain: 'cursor.com', logo: CURSOR_LOGO },
  codex: { name: 'Codex', domain: 'chatgpt.com' }
}

const AGENT_LOGO_SIZE = '0.9em'

const Agent = ({ name, domain, logo }) => (
  <Box as='span' css={theme({ whiteSpace: 'nowrap' })}>
    <Box
      as='img'
      src={logo || unavatarDomainUrl(domain)}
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

const EXAMPLES = ['stripe.com', 'linear.app', 'vercel.com'].map(domain => ({
  label: domain,
  url: domain
}))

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
    submit,
    pickExample,
    handleBlur,
    handleKeyDown,
    colorScheme,
    changeColorScheme
  } = useDesignMdState()

  const submitUrl = value => {
    trackEvent('design-md generate')
    submit(value)
  }

  const handleSubmit = event => {
    event.preventDefault()
    skipBlurRef.current = true
    submitUrl(inputUrl)
  }

  const handleExample = url => {
    trackEvent('design-md generate')
    pickExample(url)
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
          Extract any website’s design system from its computed styles and save
          it as a DESIGN.md file for <Agent {...AGENTS.claudeCode} />,{' '}
          <Agent {...AGENTS.cursor} /> or <Agent {...AGENTS.codex} />.
        </Caption>

        <ToolHighlights items={HIGHLIGHTS} />

        <UrlForm
          id='design-md-url'
          label='Domain'
          example='stripe.com'
          icon={
            <InputIcon.Microlink
              url={trimmedInput ? prependHttp(trimmedInput) : undefined}
            />
          }
          buttonLabel='Generate'
          isLoading={isLoading}
          error={inputError}
          onSubmit={handleSubmit}
          value={inputUrl}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          onChange={event => {
            setInputError('')
            setInputUrl(event.target.value)
          }}
        >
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
        </UrlForm>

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
        <Results brand={EXAMPLE_BRANDS[colorScheme]} url={EXAMPLE_URL} />
      )}
    </Box>
  )
}
