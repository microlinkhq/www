import React, { useEffect } from 'react'
import { FileText, Globe } from 'lucide-react'
import prependHttp from 'prepend-http'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import InputIcon from 'components/elements/Input/InputIcon'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import Caption from 'components/patterns/Caption/Caption'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { ToolExamples } from 'components/patterns/Tools/ToolExamples'
import { ToolHighlights } from 'components/patterns/Tools/ToolHighlights'
import { CARD_MARGIN_ON_TABLET } from 'components/patterns/Tools/side-margin'
import { ToolLoadingState } from 'components/patterns/Tools/ToolLoadingState'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import { ToolVariants } from 'components/patterns/Tools/ToolVariants'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
import { useReferrerPolicy } from 'components/hook/use-referrer-policy'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { ContactsResult } from '../result'
import { PAGE_INPUT, TEXT_INPUT, countOf, otherKind } from '../kinds'
import { CountryField } from './country-field'
import { TextForm } from './text-form'
import { useContactExtractorState } from './use-contact-extractor-state'

const LOADING_WIDTH = 860
const LOADING_HEIGHT = 240

const OPEN_FAILED =
  'We couldn’t open this page. Check the link, and that anyone can see the page without signing in.'

const INPUTS = [
  { value: PAGE_INPUT, label: 'From a page', icon: <Globe size={14} /> },
  { value: TEXT_INPUT, label: 'From text', icon: <FileText size={14} /> }
]

const foundOf = (kind, result) =>
  result[kind.key].length === 0
    ? `No ${kind.many} found.`
    : `${countOf(kind, result)} found.`

const announcementOf = (kind, result) => {
  const other = otherKind(kind)
  return result[other.key].length === 0
    ? foundOf(kind, result)
    : `${foundOf(kind, result)} ${countOf(other, result)} also found.`
}

export const Hero = ({ tool, onPageResult }) => {
  const { id, kind } = tool
  const tabId = value => `${id}-tab-${value}`
  const panelId = value => `${id}-panel-${value}`
  useReferrerPolicy('no-referrer')
  const { input, countries, page, pasted, handleInput, handleCountries } =
    useContactExtractorState(tool)

  const isText = input === TEXT_INPUT
  const { result, error, isLoading, retry } = isText ? pasted : page
  const trimmedUrl = page.inputUrl.trim()

  useEffect(() => {
    if (page.result) onPageResult?.(page.result)
  }, [page.result, onPageResult])

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Heading>{tool.title}</Heading>
      <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
        {tool.lead}
      </Caption>

      <ToolVariants />

      <ToolHighlights items={tool.highlights} />

      <Flex css={theme({ pt: [4, 4, 5, 5], justifyContent: 'center' })}>
        <SegmentedTabs
          label='Where to look'
          options={INPUTS}
          value={input}
          onChange={handleInput}
          tabId={tabId}
          panelId={panelId}
        />
      </Flex>

      <Box
        role='tabpanel'
        id={panelId(PAGE_INPUT)}
        aria-labelledby={tabId(PAGE_INPUT)}
        hidden={isText}
      >
        <UrlForm
          id={`${id}-url`}
          label='Page link'
          example={tool.linkExample}
          icon={
            <InputIcon.Microlink
              url={trimmedUrl ? prependHttp(trimmedUrl) : undefined}
            />
          }
          buttonLabel='Extract'
          isLoading={page.isLoading}
          error={page.inputError}
          onSubmit={page.handleSubmit}
          value={page.inputUrl}
          onBlur={page.handleBlur}
          onKeyDown={page.handleKeyDown}
          onChange={page.handleChange}
        />
        <ToolExamples
          examples={tool.examples}
          path={kind.path}
          onPick={page.handleExample}
        />
      </Box>

      <Box
        role='tabpanel'
        id={panelId(TEXT_INPUT)}
        aria-labelledby={tabId(TEXT_INPUT)}
        hidden={!isText}
      >
        <TextForm
          id={`${id}-text`}
          placeholder={tool.textPlaceholder}
          text={pasted.text}
          error={pasted.inputError}
          isLoading={pasted.isLoading}
          onChange={pasted.handleChange}
          onSubmit={pasted.handleSubmit}
        />
      </Box>

      {kind.hasCountries && (
        <CountryField countries={countries} onChange={handleCountries} />
      )}

      <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
        {result && announcementOf(kind, result)}
      </Box>

      {isLoading && !isText && (
        <ToolSurface css={theme({ mt: 4, mx: CARD_MARGIN_ON_TABLET })}>
          <ToolLoadingState
            label={tool.loadingLabel}
            maxWidth={LOADING_WIDTH}
            maxHeight={LOADING_HEIGHT}
          />
        </ToolSurface>
      )}

      {error && (
        <ToolError
          framed
          error={error}
          fallback={isText ? error.message : OPEN_FAILED}
          onRetry={retry}
          source={id}
        />
      )}

      {result && <ContactsResult tool={tool} result={result} />}
    </Box>
  )
}
