import { expect, it } from 'vitest'

import mdxOptions from '../../../src/plugins/mdx-options'
import { loadGatsbyMdxCompiler } from '../../utils/gatsby-mdx'

const GFM_MARKDOWN = `| a | b |
| - | - |
| 1 | 2 |

~~strike~~

- [x] done
`

it('compiles GFM with the MDX version gatsby-plugin-mdx ships', async () => {
  const { compile } = await loadGatsbyMdxCompiler()
  const output = String(await compile(GFM_MARKDOWN, mdxOptions))

  expect(output).toContain('_components.table')
  expect(output).toContain('_components.del')
  expect(output).toContain('checked: true')
})
