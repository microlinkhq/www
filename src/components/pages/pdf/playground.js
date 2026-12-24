import React from 'react'
import { layout, theme } from 'theme'
import { ToolPlayground } from 'components/patterns/ToolPlayground'
import { ChromeExtensionBannerCompact } from 'components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import { ACCENT } from './shared'

const TOOL_HREFS = ['/tools/website-to-pdf', '/tools/website-to-pdf/bulk']

export const Playground = () => (
  <ToolPlayground
    accent={ACCENT}
    toolHrefs={TOOL_HREFS}
    toolMaxWidth='none'
    footer={
      <ChromeExtensionBannerCompact
        css={theme({
          mt: 3,
          maxWidth: ['550px', '550px', layout.normal, layout.normal]
        })}
      />
    }
  >
    Skip the setup. Our interactive website to PDF tool lets you test the PDF
    API instantly: paste any public URL, configure options, and download the
    result in real time.
  </ToolPlayground>
)
