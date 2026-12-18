import React from 'react'
import { theme } from 'theme'
import Flex from 'components/elements/Flex'
import { useClipboard } from 'components/hook/use-clipboard'
import { CopyProvider, copiedToast } from 'components/pages/design-md/copy'
import { MediaCard, MediaHeading } from './media-card'
import { mediaFiles } from './media-files'
import {
  HeroViewport,
  Notice,
  PADDED_SCROLL
} from 'components/patterns/BrowserHero/viewport'

const NO_KIND_NOTICE = 'Turn on video or audio to find a file.'
const NO_MEDIA_NOTICE = 'No playable video or audio on this page.'

const MediaResult = ({ result, kinds, isLoading }) => {
  if (kinds.length === 0) return <Notice>{NO_KIND_NOTICE}</Notice>
  const files = mediaFiles(result, kinds)
  if (files.length === 0) {
    return isLoading ? null : <Notice>{NO_MEDIA_NOTICE}</Notice>
  }
  return (
    <>
      <MediaHeading result={result} />
      <Flex css={theme({ flexDirection: 'column', gap: 4 })}>
        {files.map(entry => (
          <MediaCard key={entry.file.url} entry={entry} result={result} />
        ))}
      </Flex>
    </>
  )
}

export const Viewport = ({ result, kinds, isLoading, ...frame }) => {
  const [ClipboardComponent, toClipboard] = useClipboard()

  return (
    <HeroViewport
      {...frame}
      label='Media files'
      isLoading={isLoading}
      scrollStyle={PADDED_SCROLL}
      footer={<ClipboardComponent />}
    >
      <CopyProvider value={copiedToast(toClipboard)}>
        <MediaResult result={result} kinds={kinds} isLoading={isLoading} />
      </CopyProvider>
    </HeroViewport>
  )
}
