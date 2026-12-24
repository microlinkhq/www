import React from 'react'

import { Link } from 'components/elements/Link'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PAID_REQUEST_TIMEOUT_SPAN
} from 'helpers/plan-timeouts'

export const LONG_DOCUMENT_FAQ = {
  question: 'Does Microlink limit how long a document can be?',
  text: `On Microlink a very long document can fail to render within the request timeout with an EPDFTOOLARGE error. The free plan stops at ${FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds and paid plans at ${PAID_REQUEST_TIMEOUT_SPAN} by plan, so a document that fails on the free plan can still pass on a bigger paid one. Adding detach does not lift this, because a detached request prints the document in one pass.`,
  answer: (
    <>
      <div>
        On Microlink a very long document can fail to render within the request
        timeout with an <b>EPDFTOOLARGE</b>&nbsp;error.
      </div>
      <div>
        The free plan stops at {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds and
        paid plans at {PAID_REQUEST_TIMEOUT_SPAN} by plan, so a document that
        fails on the free plan can still pass on a bigger paid&nbsp;one.
      </div>
      <div>
        Adding <Link href='/docs/api/parameters/detach'>detach</Link> does not
        lift this, because a detached request prints the document in
        one&nbsp;pass.
      </div>
    </>
  )
}
