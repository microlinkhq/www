import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

import { PROXY_LOCATION_COUNTRIES } from '../../src/helpers/proxy-locations'

const GAP = String.raw`(?:\s|\\u00a0|&nbsp;|\{' '\})+`
const TYPED_COUNT = new RegExp(
  [
    String.raw`(?<![\w.])(\d{2,3})(?=\+?${GAP}(?:ISO${GAP})?(?:country|countries|markets|codes)\b|\. proxy\.location)`,
    String.raw`(?<=\bone of )(\d{3})(?=,)`,
    String.raw`PROXY_COUNTRIES = (\d+)`
  ].join('|'),
  'g'
)

const EDGE_NETWORK_COUNTRIES = 'src/content/blog/edge-cdn.md'

const counts = globSync('src/**/*.{js,md}', {
  exclude: ['src/components/pages/editor/monaco-dts.js', EDGE_NETWORK_COUNTRIES]
}).flatMap(file =>
  Array.from(
    readFileSync(file, 'utf8').matchAll(TYPED_COUNT),
    ([, inline, listed, constant]) => ({
      file,
      count: Number(inline ?? listed ?? constant)
    })
  )
)

test('every typed proxy country count matches the shared one', () => {
  expect(
    counts
      .filter(({ count }) => count !== PROXY_LOCATION_COUNTRIES)
      .map(({ file, count }) => `${file}: ${count}`)
  ).toEqual([])
})
