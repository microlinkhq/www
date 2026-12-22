import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import ArrowLink from 'components/patterns/ArrowLink'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'

export const API_EXAMPLE = {
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com/?title=Hello%20from%20the%20URL',
  scripts:
    "document.body.innerHTML = '<h1 style=\"font: 72px system-ui\"></h1>'; document.querySelector('h1').textContent = new URLSearchParams(location.search).get('title')",
  viewport: { width: 1200, height: 630 },
  screenshot: true,
  meta: false,
  embed: 'screenshot.url'
}

export const HtmlToImageApi = () => (
  <Box
    as='section'
    id='api'
    css={theme({
      py: SECTION_VERTICAL_SPACING,
      width: '100%',
      maxWidth: layout.normal,
      mx: 'auto'
    })}
  >
    <Subhead>HTML to image API</Subhead>
    <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
      The image URL is one API call. <b>scripts</b> writes your HTML into the
      page and fills it from the <b>url</b>, <b>screenshot</b> captures it, and{' '}
      <b>embed</b> answers with the image itself.
    </Caption>
    <Flex
      css={theme({
        pt: [4, 4, 5, 5],
        px: [2, 0],
        justifyContent: 'center',
        '& > div, & > div > div:first-child': { width: '100%' }
      })}
    >
      <MultiCodeEditorInteractive height={220} mqlCode={API_EXAMPLE} />
    </Flex>
    <Flex css={theme({ pt: 4, justifyContent: 'center', fontSize: 2 })}>
      <ArrowLink href='/docs/api/parameters/embed'>Read the docs</ArrowLink>
    </Flex>
  </Box>
)
