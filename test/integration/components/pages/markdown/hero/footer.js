import fs from 'node:fs'
import path from 'node:path'
import { getContrast, mix, parseToRgb } from 'polished'
import { expect, test } from 'vitest'

import { colors } from '../../../../../../src/theme'

const WCAG_AA_NORMAL_TEXT = 4.5

const token = (file, pattern) => {
  const source = fs.readFileSync(path.join(process.cwd(), file), 'utf8')
  return colors[source.match(pattern)[1]]
}

test('the counts in the footer meet WCAG AA contrast', () => {
  const text = token(
    'src/components/pages/markdown/shared.js',
    /WordCountBadge = styled\('span'\)`[^`]*? color: '(\w+)'/
  )
  const background = token(
    'src/components/patterns/BrowserToolbar/ApiFooter.js',
    /FooterBar = styled\(Flex\)`[^`]*?bg: '(\w+)'/
  )
  const shown = mix(parseToRgb(text).alpha, '#000', background)

  expect(getContrast(shown, background)).toBeGreaterThanOrEqual(
    WCAG_AA_NORMAL_TEXT
  )
})
