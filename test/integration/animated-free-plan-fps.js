import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const SRC = path.join(process.cwd(), 'src')
const PARAMETER_PAGE = 'content/docs/api/parameters/screenshot/animated.md'
const SDK_PAGE = 'content/docs/sdk/methods/screenshot.md'
const USE_CASE =
  'components/pages/use-cases/website-screenshot/animated-screenshots.js'

const FREE_PLAN_CLAIMS = [
  [PARAMETER_PAGE, '`15` on the free plan, unless detached', 1],
  [
    PARAMETER_PAGE,
    'On the free plan, a video records at 15 frames per second unless you set `fps` or [detach](/docs/api/parameters/detach) the request',
    1
  ],
  [
    SDK_PAGE,
    '(default: `30`, `15` on the free plan unless detached, max `60`)',
    1
  ],
  [USE_CASE, '15 on the free plan unless detached', 4]
]

const read = file => readFileSync(path.join(SRC, file), 'utf8')
const occurrences = (source, claim) => source.split(claim).length - 1

describe('animated screenshot fps default', () => {
  test.each(FREE_PLAN_CLAIMS)(
    '%s states "%s" %i time(s)',
    (file, claim, expected) => {
      expect(occurrences(read(file), claim)).toBe(expected)
    }
  )
})
