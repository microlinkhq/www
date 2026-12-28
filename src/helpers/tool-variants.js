export const TOOL_VARIANTS = [
  [
    { label: 'Screenshot', href: '/tools/website-screenshot' },
    { label: 'Full page', href: '/tools/website-screenshot/full-page' },
    { label: 'Mobile', href: '/tools/website-screenshot/mobile' },
    { label: 'Animated', href: '/tools/website-screenshot/animated' },
    { label: 'Bulk', href: '/tools/website-screenshot/bulk' }
  ],
  [
    { label: 'Single', href: '/tools/website-to-pdf' },
    { label: 'Bulk', href: '/tools/website-to-pdf/bulk' }
  ],
  [
    { label: 'All networks', href: '/tools/sharing-debugger' },
    { label: 'LinkedIn', href: '/tools/linkedin-post-inspector' }
  ],
  [
    { label: 'Emails', href: '/tools/email-extractor' },
    { label: 'Phone numbers', href: '/tools/phone-number-extractor' }
  ]
]

const withoutTrailingSlash = pathname => pathname.replace(/\/+$/, '')

const EMPTY = []

export const variantsOf = pathname => {
  const path = withoutTrailingSlash(pathname)
  return (
    TOOL_VARIANTS.find(variants =>
      variants.some(({ href }) => href === path)
    ) ?? EMPTY
  )
}

export const currentVariantOf = pathname => {
  const path = withoutTrailingSlash(pathname)
  return variantsOf(path).find(({ href }) => href === path)?.href
}

export const variantMatcher =
  toolHref =>
    ({ location }) =>
      variantsOf(location.pathname).some(({ href }) => href === toolHref)
