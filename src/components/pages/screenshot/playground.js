import React from 'react'
import { colors, theme } from 'theme'
import ArrowLink from 'components/patterns/ArrowLink'
import { ToolPlayground } from 'components/patterns/ToolPlayground'

const TOOL_HREFS = [
  '/tools/website-screenshot',
  '/tools/website-screenshot/bulk'
]

export const Playground = () => (
  <ToolPlayground
    accent={colors.red6}
    toolHrefs={TOOL_HREFS}
    toolMaxWidth='none'
    footer={
      <ArrowLink
        href='/tools'
        css={theme({
          fontSize: ['20px', '20px', '24px', '24px'],
          pt: [3, 3, 4, 4]
        })}
      >
        See all the screenshot tools
      </ArrowLink>
    }
  >
    Skip the setup. Test the screenshot API instantly: paste any URL, configure
    options, and see the result in real time.
  </ToolPlayground>
)
