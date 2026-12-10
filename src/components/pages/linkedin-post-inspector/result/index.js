import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import ArrowLink from 'components/patterns/ArrowLink'
import { LinkedInPreview } from 'components/pages/sharing-debugger/preview/linkedin'
import {
  checkTags,
  countIssues,
  fixSnippet
} from 'helpers/linkedin-post-inspector'
import { SHARING_DEBUGGER_PATH } from '../shared'
import { TagChecks } from './checks'

const SectionLabel = ({ children }) => (
  <Text
    as='h3'
    css={theme({
      pb: 3,
      fontSize: 1,
      fontWeight: 'bold',
      color: 'black80',
      textAlign: 'left'
    })}
  >
    {children}
  </Text>
)

export const summaryOf = checks => {
  const issues = countIssues(checks)
  if (issues === 0) return 'All four og tags are in place.'
  return issues === 1 ? '1 tag needs work.' : `${issues} tags need work.`
}

export const InspectPlaceholder = () => (
  <Box
    aria-hidden
    css={theme({
      mt: 4,
      width: '100%',
      height: ['262px', '372px'],
      borderRadius: '12px',
      border: 1,
      borderColor: 'black10',
      bg: 'black025'
    })}
  />
)

export const InspectResult = ({ data, inspectedUrl }) => {
  const checks = checkTags(data)
  const snippet = fixSnippet(data, checks)
  const previewData = {
    ...data,
    title: data.ogTitle || data.title,
    url: data.ogUrl || data.url,
    image: data.ogImage || null
  }
  const debuggerHref = `${SHARING_DEBUGGER_PATH}?url=${encodeURIComponent(
    inspectedUrl
  )}`

  return (
    <Box id='result' css={theme({ mt: 4, width: '100%', minWidth: 0 })}>
      <Text
        as='p'
        css={theme({
          pb: 4,
          fontSize: 2,
          fontWeight: 'bold',
          textAlign: 'center',
          color: 'black'
        })}
      >
        {summaryOf(checks)}
      </Text>

      <SectionLabel>Preview on LinkedIn</SectionLabel>
      <LinkedInPreview metadata={previewData} />

      <Box css={theme({ pt: 4 })}>
        <SectionLabel>Open Graph tags</SectionLabel>
        <TagChecks checks={checks} />
      </Box>

      {snippet && (
        <Box css={theme({ pt: 4, minWidth: 0 })}>
          <SectionLabel>Add these tags to the page head</SectionLabel>
          <CodeEditor language='html' title='Missing og tags'>
            {snippet}
          </CodeEditor>
        </Box>
      )}

      <Flex css={theme({ pt: 4, justifyContent: 'center', fontSize: 1 })}>
        <ArrowLink href={debuggerHref}>
          Preview it on X, Facebook and Slack too
        </ArrowLink>
      </Flex>
    </Box>
  )
}
