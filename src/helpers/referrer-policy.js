export const SITE_REFERRER_POLICY = 'strict-origin-when-cross-origin'

export const scopeReferrerPolicy = (doc, policy) => {
  const meta = doc.createElement('meta')
  meta.name = 'referrer'
  meta.content = policy
  doc.head.appendChild(meta)
  return () => {
    meta.content = SITE_REFERRER_POLICY
    meta.remove()
  }
}
