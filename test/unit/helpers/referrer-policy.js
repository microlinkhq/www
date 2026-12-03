import { expect, test } from 'vitest'
import {
  SITE_REFERRER_POLICY,
  scopeReferrerPolicy
} from '../../../src/helpers/referrer-policy'

const fakeDocument = () => {
  const log = []
  const head = {
    appendChild: meta => log.push(['append', meta.name, meta.content])
  }
  const createElement = tag => {
    const meta = { tag }
    let content
    Object.defineProperty(meta, 'content', {
      get: () => content,
      set: value => {
        content = value
        log.push(['content', value])
      }
    })
    meta.remove = () => log.push(['remove', meta.content])
    return meta
  }
  return { doc: { head, createElement }, log }
}

test('adds the policy as a referrer meta tag', () => {
  const { doc, log } = fakeDocument()
  scopeReferrerPolicy(doc, 'no-referrer')
  expect(log.at(-1)).toEqual(['append', 'referrer', 'no-referrer'])
})

test('restores the site policy before removing the tag, since removal alone keeps the old policy', () => {
  const { doc, log } = fakeDocument()
  const restore = scopeReferrerPolicy(doc, 'no-referrer')
  log.length = 0

  restore()

  expect(log).toEqual([
    ['content', SITE_REFERRER_POLICY],
    ['remove', SITE_REFERRER_POLICY]
  ])
})
