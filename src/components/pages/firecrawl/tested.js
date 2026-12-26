import React from 'react'

import {
  GradientText,
  Section,
  SectionHeader
} from 'components/patterns/ProductStory'
import { RequestExamples } from 'components/patterns/RequestExample'

import { TESTED_AT, TESTED_REQUESTS } from './tested-requests'

const TESTED_ON = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC'
}).format(new Date(TESTED_AT))

export const TestedRequests = () => (
  <Section id='tested'>
    <SectionHeader
      title={
        <>
          Tested on the <GradientText>live&nbsp;API</GradientText>.
        </>
      }
      caption={
        <>
          We ran each of these requests on{' '}
          <time dateTime={TESTED_AT}>{TESTED_ON}</time>, and this is what came
          back, with long values cut at the “…” and some fields left out. Copy
          one or press play to run it&nbsp;yourself.
        </>
      }
    />
    <RequestExamples examples={TESTED_REQUESTS} />
  </Section>
)
