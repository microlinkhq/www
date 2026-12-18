import React from 'react'
import { useClipboard } from 'components/hook/use-clipboard'
import { BrandSections } from 'components/pages/design-md/brand-sections'
import { copiedToast } from 'components/pages/design-md/copy'
import { brandNameOf } from 'helpers/design-md-tokens'
import { theme } from 'theme'
import Text from 'components/elements/Text'
import {
  HeroViewport,
  Notice,
  PADDED_SCROLL
} from 'components/patterns/BrowserHero/viewport'

const NO_GROUP_NOTICE = 'Turn on at least one group to read the design.'
const UNREAD_NOTICE = 'Reload to read the selected groups.'

export const Viewport = ({ result, groups, isLoading, ...frame }) => {
  const [ClipboardComponent, toClipboard] = useClipboard()
  const readGroups = groups.filter(group => result.groups.includes(group))
  const isUnread = !isLoading && readGroups.length < groups.length
  const notice =
    (groups.length === 0 && NO_GROUP_NOTICE) ||
    (readGroups.length === 0 && isUnread && UNREAD_NOTICE)

  return (
    <HeroViewport
      {...frame}
      label='Brand design'
      isLoading={isLoading}
      scrollStyle={PADDED_SCROLL}
      footer={<ClipboardComponent />}
    >
      {notice
        ? (
          <Notice>{notice}</Notice>
          )
        : (
          <>
            {isUnread && (
              <Text css={theme({ color: 'black60', pb: 3 })}>
                {UNREAD_NOTICE}
              </Text>
            )}
            <BrandSections
              brand={result.brand}
              name={brandNameOf(result.url)}
              groups={readGroups}
              onCopy={copiedToast(toClipboard)}
            />
          </>
          )}
    </HeroViewport>
  )
}
