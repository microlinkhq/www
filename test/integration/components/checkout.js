import { execFileSync } from 'node:child_process'
import { describe, expect, test } from 'vitest'

const ROOT = new URL('../../../', import.meta.url)

const grep = pattern => {
  try {
    return execFileSync('git', ['grep', '-l', '-E', pattern, '--', 'src'], {
      cwd: ROOT,
      encoding: 'utf8'
    })
      .split('\n')
      .filter(Boolean)
  } catch (error) {
    if (error.status === 1) return []
    throw error
  }
}

describe('checkout', () => {
  test('no caller still threads Stripe checkout props', () => {
    expect(grep('stripeKey=\\{|canonicalUrl=\\{')).toEqual([])
  })
})
