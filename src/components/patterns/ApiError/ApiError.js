import React from 'react'
import { Link } from 'components/elements/Link'
import { getErrorMeta } from 'helpers/api-error'
import { signupUrl } from 'helpers/dashboard-url'

const PricingLink = ({ children, ...props }) => (
  <Link href='/pricing' {...props}>
    {children}
  </Link>
)

const FreeKeyLink = ({ children }) => (
  <Link href={signupUrl({ cta: 'efunction' })}>{children}</Link>
)

const FUNCTION_NEEDS_KEY = () => (
  <>
    Functions run only with an API key.{' '}
    <FreeKeyLink>Get a free one</FreeKeyLink>, no credit card asked.
  </>
)

const FRAGMENTS = {
  EFUNCTION: FUNCTION_NEEDS_KEY,
  ERATE: LinkComponent => (
    <>
      You&#8217;ve reached your daily request limit. Wait for the quota to reset
      or <LinkComponent>upgrade your plan</LinkComponent> for higher limits.
    </>
  ),
  ETIMEOUT: LinkComponent => (
    <>
      The page took too long to respond. Try again, and if the issue persists{' '}
      <LinkComponent>upgrade</LinkComponent> for extended timeouts.
    </>
  ),
  EFATAL: () =>
    'We couldn\u2019t process this URL. Make sure it points to a valid, publicly accessible page with HTML content. If the issue persists, try a different URL.',
  EPROXYNEEDED: LinkComponent => (
    <>
      Microlink detected anti-bot protection on this URL.
      <br />
      With <LinkComponent>an API key</LinkComponent>, the free one included,
      Microlink can retry blocked page HTML through the proxy.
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

const TOOL_FRAGMENTS = {
  EFUNCTION: FUNCTION_NEEDS_KEY,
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
  if (!fragment) return <>{fallback || 'Something went wrong.'}</>

  return <>{fragment(PricingLink)}</>
}
