import { expect, test } from 'vitest'

import { XTERM_SURFACE_CSS } from '../../../../../src/components/pages/cli/shared'
import { theme } from '../../../../../src/theme'
import { stylesOf } from '../../../../utils/styles-of'

const commandBar = stylesOf(theme(XTERM_SURFACE_CSS))[
  '& [data-cli-pin="command"]'
]

test('a collapsed command bar takes no height, as the terminal fit assumes', () => {
  expect(commandBar['&[data-collapsed="true"]']).toMatchObject({
    maxHeight: '0px',
    paddingBottom: '0px',
    marginBottom: '0px'
  })
})
