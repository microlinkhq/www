import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { riseIn } from 'helpers/rise-in'
import { theme, timings } from 'theme'
import { Globe, Search } from 'lucide-react'
import React from 'react'
import styled from 'styled-components'

import { RECORDING } from './alone-script'

const STEP_GAP_MS = 600
const REPLY_DELAY_MS = 300
const ENTER_MS = 360
const ICON_SIZE = 14
const SHOWN_STEPS = 4
const INLINE_MARKUP = /(\*\*[^*]+\*\*|`[^`]+`)/g

const STEP_ICON = { fetch: Globe, search: Search }
const STEP_VERB = { fetch: 'Fetched', search: 'Searched' }

const RECORDED_ON = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC'
}).format(new Date(RECORDING.date))

export const aloneTimeline = steps => {
  const shown = Math.min(steps.length, SHOWN_STEPS)
  return {
    stepAt: index => index * STEP_GAP_MS,
    replyAt: shown * STEP_GAP_MS + (shown ? REPLY_DELAY_MS : 0)
  }
}

const entersAt = ({ $at }) => `${$at}ms`

const View = styled.div`
  ${theme({ display: 'flex', flexDirection: 'column', rowGap: 2 })};
`

const Entering = styled.div`
  animation: ${riseIn} ${ENTER_MS}ms ${timings.short} ${entersAt} both;

  ${REDUCED_MOTION_MEDIA} {
    animation: none;
  }
`

const Step = styled(Entering)`
  ${theme({
    display: 'flex',
    alignItems: 'center',
    columnGap: 2,
    minWidth: 0,
    fontSize: 0,
    color: 'black60'
  })};
`

const Target = styled.span`
  ${theme({
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  })};
`

const Failed = styled.span`
  ${theme({ flexShrink: 0, color: 'red7', fontWeight: 'bold' })};
`

const Reply = styled(Entering)`
  ${theme({
    display: 'flex',
    flexDirection: 'column',
    rowGap: 2,
    pt: 1,
    fontSize: 1,
    lineHeight: 2,
    color: 'black'
  })};
`

const Paragraph = styled.p`
  overflow-wrap: anywhere;
  white-space: pre-line;
  ${theme({ m: 0 })};
`

const Code = styled.code`
  ${theme({
    fontFamily: 'mono',
    fontSize: 0,
    bg: 'gray1',
    px: 1,
    borderRadius: 2
  })};
`

const Source = styled.p`
  ${theme({ m: 0, pt: 1, fontSize: 0, color: 'black50' })};
`

const inline = text =>
  text.split(INLINE_MARKUP).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <b key={index}>{part.slice(2, -2)}</b>
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <Code key={index}>{part.slice(1, -1)}</Code>
    }
    return part
  })

const StepRow = ({ step, at }) => {
  const Icon = STEP_ICON[step.tool]
  return (
    <Step $at={at}>
      <Icon size={ICON_SIZE} aria-hidden='true' />
      <Target>
        {STEP_VERB[step.tool]} {step.target}
        {step.count > 1 && ` ×${step.count}`}
      </Target>
      {step.status && <Failed>{step.status}</Failed>}
    </Step>
  )
}

export const AloneView = ({ script }) => {
  const { stepAt, replyAt } = aloneTimeline(script.steps)
  const shown = script.steps.slice(0, SHOWN_STEPS)
  const hidden = script.steps.length - shown.length

  return (
    <View data-recorded={script.recorded}>
      {shown.map((step, index) => (
        <StepRow key={index} step={step} at={stepAt(index)} />
      ))}
      {hidden > 0 && (
        <Step $at={stepAt(shown.length - 1)}>
          and {hidden} more {hidden === 1 ? 'step' : 'steps'}
        </Step>
      )}
      <Reply $at={replyAt}>
        {script.reply.map((paragraph, index) => (
          <Paragraph key={index}>{inline(paragraph)}</Paragraph>
        ))}
        {script.recorded && (
          <Source>
            Start of a real {RECORDING.model} reply, recorded {RECORDED_ON} with
            web search and web fetch only.
          </Source>
        )}
      </Reply>
    </View>
  )
}
