import React from 'react'

import { Link } from 'components/elements/Link'
import {
  DETACHED_REQUEST_TIMEOUT_MINUTES,
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'

export const LONG_DOCUMENT_FAQ = {
  question: 'Does Microlink limit how long a document can be?',
  text: `On Microlink a very long document can fail to render within the request timeout with an EPDFTOOLARGE error. The free plan stops at ${FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds and Pro at ${PRO_PLAN_REQUEST_TIMEOUT_SECONDS}, so a document that fails on the free plan can still pass on Pro. With detach, the request runs in the background with ${DETACHED_REQUEST_TIMEOUT_MINUTES} minutes on either plan.`,
  answer: (
    <>
      <div>
        On Microlink a very long document can fail to render within the request
        timeout with an <b>EPDFTOOLARGE</b>&nbsp;error.
      </div>
      <div>
        The free plan stops at {FREE_PLAN_REQUEST_TIMEOUT_SECONDS} seconds and
        Pro at {PRO_PLAN_REQUEST_TIMEOUT_SECONDS}, so a document that fails on
        the free plan can still pass on&nbsp;Pro.
      </div>
      <div>
        With <Link href='/docs/api/parameters/detach'>detach</Link>, the request
        runs in the background with {DETACHED_REQUEST_TIMEOUT_MINUTES}
        &nbsp;minutes on either&nbsp;plan.
      </div>
    </>
  )
}
