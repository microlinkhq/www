import React from 'react'

import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'

export const LONG_DOCUMENT_FAQ = {
  question: 'Does Microlink limit how long a document can be?',
  text: `On Microlink a very long document can fail to render within the request timeout with an EPDFTOOLARGE error. The free plan stops at ${FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds and paid plans at ${PRO_PLAN_REQUEST_TIMEOUT_SECONDS}, so a document that fails on the free plan can still pass on a paid one.`,
  answer: (
    <>
      <div>
        On Microlink a very long document can fail to render within the request
        timeout with an <b>EPDFTOOLARGE</b>&nbsp;error.
      </div>
      <div>
        The free plan stops at {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds and
        paid plans at {PRO_PLAN_REQUEST_TIMEOUT_SECONDS}, so a document that
        fails on the free plan can still pass on a paid&nbsp;one.
      </div>
    </>
  )
}
