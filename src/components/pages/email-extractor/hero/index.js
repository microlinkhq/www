import React, { useEffect } from 'react'
import { FileText, Mail, Phone, ShieldCheck, Globe } from 'lucide-react'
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
import { ToolLoadingState } from 'components/patterns/Tools/ToolLoadingState'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
import { useReferrerPolicy } from 'components/hook/use-referrer-policy'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { ContactsResult } from '../result'
import {
  EXAMPLES,
  PAGE_INPUT,
  TEXT_INPUT,
  TOOL_PATH,
  isEmpty,
  summaryOf
} from '../shared'
import { CountryField } from './country-field'
import { TextForm } from './text-form'
import { useEmailExtractorState } from './use-email-extractor-state'

const LOADING_WIDTH = 860
const LOADING_HEIGHT = 240

const OPEN_FAILED =
  'We couldn’t open this page. Check the link, and that anyone can see the page without signing in.'

const HIGHLIGHTS = [
  { Icon: Mail, label: 'Emails' },
  { Icon: Phone, label: 'Phone numbers' },
  { Icon: ShieldCheck, label: 'No login, no extension' }
]

const INPUTS = [
  { value: PAGE_INPUT, label: 'From a page', icon: <Globe size={14} /> },
  { value: TEXT_INPUT, label: 'From text', icon: <FileText size={14} /> }
]

const tabId = value => `email-extractor-tab-${value}`
const panelId = value => `email-extractor-panel-${value}`

const announcementOf = result =>
  isEmpty(result)
    ? 'No emails or phone numbers found.'
    : `${summaryOf(result)} found.`

export const Hero = ({ onPageResult }) => {
  useReferrerPolicy('no-referrer')
  const { input, countries, page, pasted, handleInput, handleCountries } =
    useEmailExtractorState()

  const isText = input === TEXT_INPUT
  const { result, error, isLoading, retry } = isText ? pasted : page
  const trimmedUrl = page.inputUrl.trim()

  useEffect(() => {
    if (page.result) onPageResult?.(page.result)
  }, [page.result, onPageResult])

  return (
    <Box as='section' id='hero' css={theme({ width: '100%', minWidth: 0 })}>
      <Heading>Email Extractor</Heading>
      <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
        Paste a link or any text. Get every email address and phone number in
        it.
      </Caption>

      <ToolHighlights items={HIGHLIGHTS} />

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
          id='email-extractor-url'
          label='Page link'
          example='example.com/contact'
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
          examples={EXAMPLES}
          path={TOOL_PATH}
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
          text={pasted.text}
          error={pasted.inputError}
          isLoading={pasted.isLoading}
          onChange={pasted.handleChange}
          onSubmit={pasted.handleSubmit}
        />
      </Box>

      <CountryField countries={countries} onChange={handleCountries} />

      <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
        {result && announcementOf(result)}
      </Box>

      {isLoading && !isText && (
        <ToolSurface css={theme({ mt: 4 })}>
          <ToolLoadingState
            label='Finding contacts'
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
          source='email-extractor'
        />
      )}

      {result && <ContactsResult result={result} />}
    </Box>
  )
}
