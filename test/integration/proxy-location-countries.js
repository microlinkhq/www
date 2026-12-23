import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

import { PROXY_LOCATION_COUNTRIES } from '../../src/helpers/proxy-locations'

const TYPED_COUNT =
  /(?<![\w.])(\d{2,3})(?= (?:ISO )?(?:country|countries|markets|codes)\b|\. proxy\.location)|(?<=\bone of )(\d{3})(?=,)|PROXY_COUNTRIES = (\d+)/g

const counts = globSync('src/{components,helpers,pages}/**/*.js', {
  exclude: ['src/components/pages/editor/monaco-dts.js']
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
