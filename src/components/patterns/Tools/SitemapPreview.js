import React from 'react'
import { theme } from 'theme'
import Text from 'components/elements/Text'
import { PreviewCard } from './PreviewCard'

const ROWS = [
  '/use-cases/scraping',
  '/features/proxy',
  '/docs/api/parameters',
  '/blog/compress',
  '/tools/sharing-debugger'
]

const SitemapPreview = () => (
  <PreviewCard>
    <Text
      css={theme({
        fontSize: 0,
        fontWeight: 'bold',
        color: 'black70',
        px: 2,
        py: 1,
        borderBottom: 1,
        borderBottomColor: 'black05'
      })}
    >
      5 URLs
    </Text>
    {ROWS.map(path => (
      <Text
        key={path}
        css={theme({
          fontSize: 0,
          fontFamily: 'mono',
          color: 'black60',
          px: 2,
          py: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        })}
      >
        {path}
      </Text>
    ))}
  </PreviewCard>
)

export default SitemapPreview
