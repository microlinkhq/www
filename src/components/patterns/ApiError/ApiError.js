import React from 'react'
import { theme } from 'theme'
import { Link } from 'components/elements/Link'
import SignupLink from 'components/patterns/SignupLink'
import { getErrorMeta } from 'helpers/api-error'
import { LONGER_TIMEOUT_PLAN } from 'helpers/plan-timeouts'

const PricingLink = ({ children, ...props }) => (
  <Link href='/pricing' {...props}>
    {children}
  </Link>
)

const FRAGMENTS = {
  ERATE: LinkComponent => (
    <>
      You&#8217;ve reached your daily request limit. Wait for the quota to reset
      or <LinkComponent>upgrade your plan</LinkComponent> for higher limits.
    </>
  ),
  ETIMEOUT: LinkComponent => (
    <>
      The page took too long to respond. Try again, and if the issue persists{' '}
      <LinkComponent>
        upgrade to {LONGER_TIMEOUT_PLAN.name} or above
      </LinkComponent>{' '}
      for a longer timeout.
    </>
  ),
  EFATAL: () =>
    'We couldn\u2019t process this URL. Make sure it points to a valid, publicly accessible page with HTML content. If the issue persists, try a different URL.',
  EPROXYNEEDED: LinkComponent => (
    <>
      Microlink detected anti-bot protection on this URL.
      <br />
      With <LinkComponent>an API key</LinkComponent>, the free one included,
      Microlink can retry through the proxy.
    </>
  ),
  EMPTY_MARKDOWN: LinkComponent => (
    <>
      The page may not exist, return empty content, or be behind anti-bot /
      anti-scraping protection. With <LinkComponent>an API key</LinkComponent>,
      the free one included, Microlink can retry detected blocks through the
      proxy.
    </>
  )
}

const FreeKeyPrompt = ({ subject, cta }) => (
  <>
    {subject} only with an API key.{' '}
    <SignupLink cta={cta} component={Link}>
      Get a free one
    </SignupLink>
    , no credit card asked.
  </>
)

const TOOL_FRAGMENTS = {
  EFUNCTION: () => <FreeKeyPrompt subject='Functions run' cta='efunction' />,
  EEVALUATE: () => <FreeKeyPrompt subject='Evaluate runs' cta='eevaluate' />,
  ETYPE: () => <FreeKeyPrompt subject='Type functions run' cta='etype' />,
  EDEDUPE: () => <FreeKeyPrompt subject='Dedupe runs' cta='ededupe' />,
  ESCRIPTS: () => <FreeKeyPrompt subject='Scripts run' cta='escripts' />,
  EMODULES: () => <FreeKeyPrompt subject='Modules run' cta='emodules' />,
  ENETWORK: () => <FreeKeyPrompt subject='Network runs' cta='enetwork' />,
  ERATE: () =>
    'You\u2019ve reached your request limit. Try again once it resets.',
  ETIMEOUT: () => 'The page took too long to respond. Try again in a moment.',
  EFATAL: FRAGMENTS.EFATAL,
  EPROXYNEEDED: () =>
    'This site blocks automated access, so the free tool can\u2019t reach it.',
  EMPTY_MARKDOWN: () =>
    'The page may not exist, return empty content, or block automated access.'
}

export const ApiErrorTitle = ({ code }) => {
  const { title } = getErrorMeta(code)
  return <>{title}</>
}

export const ApiErrorBody = ({ code, fallback, variant }) => {
  const fragment = (variant === 'tool' ? TOOL_FRAGMENTS : FRAGMENTS)[code]
  if (!fragment) {
    return (
      <span css={theme({ overflowWrap: 'anywhere' })}>
        {fallback || 'Something went wrong.'}
      </span>
    )
  }

  return <>{fragment(PricingLink)}</>
}
