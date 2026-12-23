import React from 'react'
import { theme } from 'theme'
import { FileText, Shield, Zap } from 'lucide-react'
import prependHttp from 'prepend-http'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import Input, { URL_FIELD_WIDTH } from 'components/elements/Input/Input'
import InputIcon from 'components/elements/Input/InputIcon'
import Caption from 'components/patterns/Caption/Caption'
import { Results } from 'components/pages/sitemap/results'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { useSitemapState } from './use-sitemap-state'

const HIGHLIGHTS = [
  { Icon: Zap, label: 'Respects robots.txt' },
  { Icon: FileText, label: 'Finds all sitemap files' },
  { Icon: Shield, label: 'Fast and free' }
]

const EXAMPLES = [
  { label: 'microlink.io', url: 'https://microlink.io' },
  { label: 'vercel.com', url: 'https://vercel.com' },
  { label: 'stripe.com', url: 'https://stripe.com' }
]

export const Hero = () => {
  const {
    inputUrl,
    inputError,
    urls,
    error,
    isLoading,
    handleChange,
    handleKeyDown,
    handleBlur,
    handleSubmit,
    handleExample,
    retry
  } = useSitemapState()

  const trimmedInput = inputUrl.trim()

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Box id='input' css={theme({ width: '100%', minWidth: 0 })}>
        <Heading>Sitemap URLs</Heading>
        <Caption
          forwardedAs='h2'
          css={theme({
            pt: [3, 3, 4, 4],
            px: [4, 0]
          })}
        >
          Paste a site URL. We’ll find its sitemap and list every URL without
          duplicates.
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
                id='sitemap-url'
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
                label='Site URL'
                autoCapitalize='none'
                autoComplete='url'
                autoCorrect='off'
                inputMode='url'
                name='url'
                example='unavatar.io'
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
              List URLs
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
          path='/tools/sitemap'
          onPick={handleExample}
        />
      </Box>

      {error && (
        <ToolError
          framed
          error={error}
          onRetry={retry}
          fallback={error.message || "We couldn't read this site's sitemap."}
          source='sitemap'
        />
      )}

      {urls && <Results urls={urls} />}
    </Box>
  )
}
