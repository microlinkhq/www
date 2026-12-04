---
title: 'detach › webhook'
description: 'Have the API post the result of a detached request to your https URL, signed with your API key, instead of sending the request again to collect it.'
isPro: true
---

import { DETACHED_RESULT_HOURS } from 'helpers/plan-timeouts'
import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type } from 'components/markdown/Type'

Type: <Type children='<string>'/><br/>
Values: an `https` URL

It posts the outcome of a [detached](/docs/api/parameters/detach) request to this URL once the request finishes, so you never send it again to collect the result.

<MultiCodeEditorInteractive mqlCode={{
  url: 'https://microlink.io',
  screenshot: true,
  detach: { webhook: 'https://example.com/microlink' }
}} />

The delivery is a JSON `POST` with the body the same request would get once it finishes, signed the [Standard Webhooks](https://www.standardwebhooks.com) way with your API key. Any answer but a `2xx` is tried again for up to {DETACHED_RESULT_HOURS} hours. A request that answers `200` at once calls no webhook.

The URL needs an [API key](/docs/api/basics/authentication), must be `https`, and its host must resolve to public addresses. Read [how a delivery works](/docs/api/parameters/detach#webhook) for the payload, how to verify it, and the retries.
