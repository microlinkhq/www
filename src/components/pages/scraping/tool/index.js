import React, { useState } from 'react'
import prependHttp from 'prepend-http'
import { layout, theme } from 'theme'
import Box from 'components/elements/Box'
import InputIcon from 'components/elements/Input/InputIcon'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import Text from 'components/elements/Text'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { CountryField } from 'components/patterns/ContactExtractor/hero/country-field'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import { ToolLoadingState } from 'components/patterns/Tools/ToolLoadingState'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import { UrlForm } from 'components/patterns/Tools/UrlForm'
import { hostnameOf } from 'helpers/extract-domain'
import { METADATA, scrapeQuery } from 'helpers/scrape-page'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { KindChoices } from './kind-choices'
import { KIND_DETAILS, summaryOf } from './kinds'
import { ResultPanel } from './result-panel'
import { useScrapeTool } from './use-scrape-tool'

const CODE_HEIGHT = 300
const LOADING_WIDTH = 480
const LOADING_HEIGHT = 300

const OPEN_FAILED =
  'We couldn’t open this page. Check the link, and that anyone can see the page without signing in.'

const tabId = kind => `scraping-tab-${kind}`
const panelId = kind => `scraping-panel-${kind}`

const Message = ({ children }) => (
  <ToolSurface css={theme({ p: 4, textAlign: 'center' })}>
    <Text as='p' css={theme({ fontSize: 1, color: 'black60' })}>
      {children}
    </Text>
  </ToolSurface>
)

const Results = ({ kinds, result, showsExample }) => {
  const [chosen, setChosen] = useState(kinds[0])
  const active = kinds.includes(chosen) ? chosen : kinds[0]

  return (
    <>
      <Text
        as='h2'
        css={theme({
          pb: 3,
          fontSize: 1,
          fontWeight: 'bold',
          overflowWrap: 'anywhere'
        })}
      >
        {showsExample ? 'Example: ' : 'Found on '}
        {hostnameOf(result.pageUrl)}
      </Text>
      <SegmentedTabs
        label='Results'
        options={kinds.map(kind => ({
          value: kind,
          label: `${KIND_DETAILS[kind].label} ${KIND_DETAILS[kind].sizeOf(
            result
          )}`
        }))}
        value={active}
        onChange={setChosen}
        tabId={tabId}
        panelId={panelId}
      />
      {kinds.map(kind => (
        <Box
          key={kind}
          role='tabpanel'
          id={panelId(kind)}
          aria-labelledby={tabId(kind)}
          hidden={kind !== active}
          css={theme({ pt: 3 })}
        >
          {kind === active && (
            <ResultPanel kind={KIND_DETAILS[kind]} result={result} />
          )}
        </Box>
      ))}
    </>
  )
}

const announcementOf = ({ kinds, result, showsExample }) => {
  if (!result || showsExample || kinds.length === 0) return ''
  return `Found on ${hostnameOf(result.pageUrl)}: ${summaryOf(kinds, result)}.`
}

export const ScrapeTool = () => {
  const tool = useScrapeTool()
  const { kinds, result, request, inputUrl, retry: handleRetry } = tool
  const trimmedUrl = inputUrl.trim()

  return (
    <Box
      id='tool'
      css={theme({
        width: '100%',
        minWidth: 0,
        maxWidth: layout.large,
        mx: 'auto'
      })}
    >
      <UrlForm
        id='scraping-url'
        label='Page link'
        example='example.com/contact'
        autoFocus={false}
        icon={
          <InputIcon.Microlink
            url={trimmedUrl ? prependHttp(trimmedUrl) : undefined}
          />
        }
        buttonLabel='Extract'
        isLoading={tool.isLoading}
        error={tool.inputError}
        onSubmit={tool.handleSubmit}
        value={inputUrl}
        onBlur={tool.handleBlur}
        onKeyDown={tool.handleKeyDown}
        onChange={tool.handleChange}
      />
      <KindChoices kinds={kinds} onToggle={tool.handleKind} />
      {kinds.includes('phones') && (
        <CountryField
          countries={tool.countries}
          onChange={tool.handleCountries}
        />
      )}

      <Box role='status' aria-live='polite' css={visuallyHiddenCss}>
        {announcementOf(tool)}
      </Box>

      {tool.error && (
        <ToolError
          framed
          error={tool.error}
          fallback={OPEN_FAILED}
          onRetry={handleRetry}
          source='scraping'
        />
      )}

      <Box
        css={theme({
          display: 'grid',
          gridTemplateColumns: [
            'minmax(0, 1fr)',
            'minmax(0, 1fr)',
            'minmax(0, 1fr)',
            'minmax(0, 11fr) minmax(0, 9fr)'
          ],
          alignItems: 'start',
          gap: 4,
          pt: 4
        })}
      >
        {kinds.length === 0 && <Message>Choose what to get.</Message>}
        {kinds.length > 0 && result && (
          <Box css={theme({ minWidth: 0 })}>
            <Results
              kinds={kinds}
              result={result}
              showsExample={tool.showsExample}
            />
          </Box>
        )}
        {tool.isLoading && (
          <ToolSurface>
            <ToolLoadingState
              label='Reading the page'
              maxWidth={LOADING_WIDTH}
              maxHeight={LOADING_HEIGHT}
            />
          </ToolSurface>
        )}
        {kinds.length > 0 && tool.waitingUrl && (
          <Message>
            Press Extract to read {hostnameOf(tool.waitingUrl)}.
          </Message>
        )}
        {kinds.length > 0 && (
          <Box
            css={theme({
              minWidth: 0,
              '& > div, & > div > div': { width: '100%' }
            })}
          >
            <Text
              as='h2'
              css={theme({ pb: 3, fontSize: 1, fontWeight: 'bold' })}
            >
              The API call for this
            </Text>
            <MultiCodeEditorInteractive
              height={CODE_HEIGHT}
              mqlCode={{
                url: request.url,
                ...scrapeQuery(kinds, request.countries),
                ...(kinds.includes(METADATA) && { sdkMethod: METADATA })
              }}
            />
          </Box>
        )}
      </Box>
    </Box>
  )
}
