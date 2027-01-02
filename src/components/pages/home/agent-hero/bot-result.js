import { PROMPTS } from 'components/pages/home/hero/constants'
import Output, { hasOutput } from 'components/pages/home/output'
import {
  ErrorContent,
  RateLimitedContent
} from 'components/pages/home/hero/result-contents'
import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { riseIn } from 'helpers/rise-in'
import { theme, timings } from 'theme'
import { Plug } from 'lucide-react'
import React from 'react'
import styled, { keyframes } from 'styled-components'

import { hostOf } from './alone-script'
import { replyNotes } from './reply-notes'

const ICON_SIZE = 14
const PROTOCOL = /^https?:\/\//
const ENTER_MS = 360

const TOOL_BY_VERTICAL = {
  animated: 'screenshot',
  preview: 'metadata',
  html: 'extract',
  text: 'extract',
  embed: 'extract',
  technologies: 'extract',
  sitemap: 'extract',
  video: 'extract',
  audio: 'extract'
}

export const toolName = vertical =>
  `microlink_${TOOL_BY_VERTICAL[vertical] || vertical}`

const spin = keyframes`
  to { transform: rotate(360deg) }
`

const Result = styled.div`
  ${theme({ display: 'flex', flexDirection: 'column', rowGap: 2 })};
`

const ToolCall = styled.div`
  ${theme({
    display: 'flex',
    alignItems: 'center',
    columnGap: 2,
    minWidth: 0,
    fontSize: 0,
    color: 'black60'
  })};
`

const ToolName = styled.code`
  ${theme({ fontFamily: 'mono', color: 'black80' })};
`

const Failed = styled.span`
  ${theme({ color: 'red7', fontWeight: 'bold' })};
`

const Reply = styled.p`
  animation: ${riseIn} ${ENTER_MS}ms ${timings.short} both;
  ${theme({ m: 0, pt: 1, fontSize: 1, lineHeight: 2, color: 'black' })};

  ${REDUCED_MOTION_MEDIA} {
    animation: none;
  }
`

const Spinner = styled.span`
  width: ${ICON_SIZE}px;
  height: ${ICON_SIZE}px;
  animation: ${spin} 700ms linear infinite;
  ${theme({
    border: 2,
    borderColor: 'black10',
    borderTopColor: 'black50',
    borderRadius: '50%',
    flexShrink: 0
  })};

  ${REDUCED_MOTION_MEDIA} {
    animation: none;
  }
`

const Attachment = styled.div`
  animation: ${riseIn} ${ENTER_MS}ms ${timings.short} both;
  ${theme({
    border: 1,
    borderColor: 'black10',
    borderRadius: 4,
    bg: 'white',
    overflow: 'hidden'
  })};

  & * {
    box-shadow: none;
  }

  & a {
    ${theme({ color: 'link' })};
  }

  ${REDUCED_MOTION_MEDIA} {
    animation: none;
  }
`

const TOOL_VERB = {
  loading: 'Using',
  success: 'Used',
  error: 'Used',
  'rate-limited': 'Used'
}

const FAILURE = { error: 'Failed', 'rate-limited': 'Limit reached' }

const SUCCESS_REPLY = {
  screenshot: host => `Here’s the screenshot of ${host}.`,
  animated: host => `Here’s the recording of ${host}.`,
  pdf: host => `Here’s ${host} as a PDF.`,
  markdown: host => `Here’s ${host} as Markdown.`,
  html: host => `Here’s the rendered HTML of ${host}.`,
  text: host => `Here’s the text of ${host}.`,
  metadata: host => `Here’s the metadata of ${host}.`,
  preview: host => `Here’s the link preview for ${host}.`,
  embed: host => `Here’s the embed for ${host}.`,
  brand: host => `Here’s the brand of ${host}.`,
  extract: host => `Here’s the data from ${host}.`,
  function: host => `I ran the function on ${host}. Here’s what it returned.`,
  lighthouse: host => `Here’s the Lighthouse report for ${host}.`,
  search: () => 'Here are the results.',
  sitemap: host => `Here are the URLs in the sitemap of ${host}.`,
  technologies: host => `Here’s what ${host} is built with.`,
  video: host => `Here’s the video from ${host}.`,
  audio: host => `Here’s the audio from ${host}.`
}

const FAILURE_REPLY = {
  error: 'Microlink returned an error for this page.',
  'rate-limited': 'The free daily limit for this demo is used up.'
}

const NOTHING_FOUND_REPLY = {
  video: ({ host, page }) =>
    `I couldn’t find a video file on ${host}. To film the page itself, ask for “${PROMPTS.animated} of ${page}”.`,
  audio: ({ host }) => `I couldn’t find an audio file on ${host}.`
}

const resultFrom = host => `Here’s the result from ${host}.`

const nothingFound = ({ host }) => `I got nothing back from ${host}.`

const foundReply = (vertical, host) =>
  (SUCCESS_REPLY[vertical] || resultFrom)(host)

const nothingFoundReply = ({ vertical, fullUrl }, host) => {
  const reply = NOTHING_FOUND_REPLY[vertical] || nothingFound
  return reply({ host, page: fullUrl.replace(PROTOCOL, '') })
}

const resultReply = ({ status, D, body }) => {
  if (FAILURE_REPLY[status]) return FAILURE_REPLY[status]
  const host = hostOf(D.fullUrl)
  const arrivedEmpty = Boolean(body) && !hasOutput({ D, body })
  return arrivedEmpty
    ? nothingFoundReply(D, host)
    : foundReply(D.vertical, host)
}

export const replyFor = req =>
  [...replyNotes(req.D), resultReply(req)].join(' ')

const ATTACHMENT = {
  success: req => <Output req={req} />,
  error: req => <ErrorContent req={req} />,
  'rate-limited': () => <RateLimitedContent />
}

export const BotResult = ({ req, replied = true }) => {
  if (req.status === 'idle') return null
  const status = replied ? req.status : 'loading'
  const attachment = ATTACHMENT[status]
  const settled = status !== 'loading'
  return (
    <Result data-status={status}>
      <ToolCall>
        {settled
          ? (
            <Plug size={ICON_SIZE} aria-hidden='true' />
            )
          : (
            <Spinner aria-hidden='true' />
            )}
        <span>
          {TOOL_VERB[status]} <ToolName>{toolName(req.D.vertical)}</ToolName>
          {!settled && '…'}
        </span>
        {FAILURE[status] && <Failed>{FAILURE[status]}</Failed>}
      </ToolCall>
      {settled && <Reply>{replyFor({ ...req, status })}</Reply>}
      {attachment && (status !== 'success' || req.body) && (
        <Attachment>{attachment(req)}</Attachment>
      )}
    </Result>
  )
}
