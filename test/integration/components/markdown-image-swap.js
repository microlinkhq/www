import { describe, expect, test } from 'vitest'

import { read } from '../../utils/read-source'

const styles = read('src/styles/main.scss')

describe('markdown Image hover swap', () => {
  test('installs the icon swap transition with its reduced motion guard', () => {
    expect(styles).toContain('--icon-swap-dur: 250ms')
    expect(styles).toContain('--icon-swap-blur: 2px')
    expect(styles).toContain('--icon-swap-ease: ease-in-out')
    expect(styles).toContain('grid-area: 1 / 1')
    expect(styles).toContain('will-change: opacity, filter, transform')

    const guard = styles.slice(
      styles.lastIndexOf('@media (prefers-reduced-motion: reduce)')
    )
    expect(guard).toContain(
      '.t-icon-swap .t-icon { transition: none !important; }'
    )
  })
})
