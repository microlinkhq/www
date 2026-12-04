import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import ArrowLink from 'components/patterns/ArrowLink'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'

export const API_FUNCTION = `async ({ page, markup }) => {
  await page.setContent(markup)
  return page.screenshot({ encoding: 'base64' })
}`

export const API_EXAMPLE = {
  url: 'https://example.com',
  function: API_FUNCTION,
  markup: '<h1 style="font-family: system-ui">Hello from HTML</h1>',
  meta: false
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
      This page is one API call. Send your HTML as a parameter, render it with{' '}
      <b>function</b>, and get the image back as base64.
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
      <ArrowLink href='/docs/api/parameters/function'>Read the docs</ArrowLink>
    </Flex>
  </Box>
)
