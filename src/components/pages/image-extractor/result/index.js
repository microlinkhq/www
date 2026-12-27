import React, { useState } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import ArrowLink from 'components/patterns/ArrowLink'
import { CheckboxField } from 'components/patterns/Tools/settings'
import {
  CARD_MARGIN_ON_TABLET,
  SIDE_PADDING_BELOW_DESKTOP
} from 'components/patterns/Tools/side-margin'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import { useClipboard } from 'components/hook/use-clipboard'
import { hostnameOf } from 'helpers/extract-domain'
import { trackEvent } from 'helpers/gtag'
import { archiveName } from 'helpers/image-extractor'
import { scrapingHref } from 'helpers/scraping-href'
import { countImages } from '../shared'
import { DownloadNotice } from './download-notice'
import { ImageCard } from './image-card'
import { useImageDownloads } from './use-image-downloads'

const GRID_COLUMNS = [
  'repeat(2, minmax(0, 1fr))',
  'repeat(3, minmax(0, 1fr))',
  'repeat(4, minmax(0, 1fr))',
  'repeat(4, minmax(0, 1fr))'
]

const allUrls = images => new Set(images.map(({ url }) => url))

const NoImages = ({ pageUrl }) => (
  <ToolSurface
    css={theme({
      mt: 4,
      mx: CARD_MARGIN_ON_TABLET,
      px: [3, 4],
      py: [4, 5],
      textAlign: 'center'
    })}
  >
    <Text css={theme({ fontWeight: 'bold' })}>
      No images found on this page
    </Text>
    <Text as='p' css={theme({ pt: 2, fontSize: 1, color: 'black60' })}>
      The page opened, but it has no image files we can list. Pictures drawn as
      CSS backgrounds or inline SVG don’t show up here. A screenshot captures
      them all.
    </Text>
    <Flex css={theme({ pt: 3, justifyContent: 'center' })}>
      <ArrowLink
        href={`/tools/website-screenshot?url=${encodeURIComponent(pageUrl)}`}
      >
        Take a screenshot instead
      </ArrowLink>
    </Flex>
  </ToolSurface>
)

const SelectAll = ({ selectedCount, total, onChange }) => (
  <CheckboxField
    label={`Select all (${selectedCount} of ${total})`}
    labelColor='black60'
  >
    <input
      type='checkbox'
      checked={selectedCount === total}
      ref={element => {
        if (element) {
          element.indeterminate = selectedCount > 0 && selectedCount < total
        }
      }}
      onChange={onChange}
    />
  </CheckboxField>
)

const ImageGrid = ({ images, pageUrl }) => {
  const [selected, setSelected] = useState(() => allUrls(images))
  const [ClipboardComponent, toClipboard] = useClipboard()
  const downloads = useImageDownloads(archiveName(pageUrl))
  const { busy, openOnly, downloadOne, downloadSelection } = downloads
  const selectedImages = images.filter(({ url }) => selected.has(url))
  const linkedUrls = selectedImages
    .filter(({ inline }) => !inline)
    .map(({ url }) => url)
  const isBusy = Boolean(busy)

  const toggle = url =>
    setSelected(current => {
      const next = new Set(current)
      if (!next.delete(url)) next.add(url)
      return next
    })

  const copyUrls = () => {
    trackEvent('image extractor copy urls', { images: linkedUrls.length })
    toClipboard({ copy: linkedUrls.join('\n'), text: 'URLs copied' })
  }

  return (
    <Box css={theme({ mt: 4, width: '100%', minWidth: 0 })}>
      <ClipboardComponent />
      <Flex
        css={theme({
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 3,
          px: SIDE_PADDING_BELOW_DESKTOP
        })}
      >
        <Box css={theme({ minWidth: 0 })}>
          <Text
            as='h2'
            css={theme({
              fontWeight: 'bold',
              fontVariantNumeric: 'tabular-nums',
              overflowWrap: 'anywhere'
            })}
          >
            {countImages(images.length)} on {hostnameOf(pageUrl)}
          </Text>
          <SelectAll
            selectedCount={selectedImages.length}
            total={images.length}
            onChange={() =>
              setSelected(
                selectedImages.length === images.length
                  ? new Set()
                  : allUrls(images)
              )}
          />
        </Box>
        <Flex css={theme({ gap: 2, flexWrap: 'wrap' })}>
          <Button
            type='button'
            disabled={linkedUrls.length === 0}
            onClick={copyUrls}
          >
            Copy URLs
          </Button>
          <Button
            type='button'
            variant='featured'
            loading={downloads.isSavingSelection}
            disabled={isBusy || selectedImages.length === 0}
            onClick={() => downloadSelection(selectedImages)}
          >
            Download {selectedImages.length}
          </Button>
        </Flex>
      </Flex>
      <DownloadNotice downloads={downloads} />
      <Box
        as='ul'
        css={theme({
          display: 'grid',
          gridTemplateColumns: GRID_COLUMNS,
          gap: [2, 3],
          listStyle: 'none',
          m: 0,
          mt: 3,
          p: 0,
          px: SIDE_PADDING_BELOW_DESKTOP
        })}
      >
        {images.map(image => (
          <ImageCard
            key={image.url}
            image={image}
            isSelected={selected.has(image.url)}
            isOpenOnly={openOnly.has(image.url)}
            isSaving={busy === image.url}
            isDisabled={isBusy}
            onToggle={toggle}
            onDownload={downloadOne}
          />
        ))}
      </Box>
      <Flex css={theme({ pt: 3, px: SIDE_PADDING_BELOW_DESKTOP, fontSize: 1 })}>
        <ArrowLink href={scrapingHref(pageUrl)}>
          Need links or emails too?
        </ArrowLink>
      </Flex>
    </Box>
  )
}

export const ImagesResult = ({ images, pageUrl }) =>
  images.length === 0
    ? (
      <NoImages pageUrl={pageUrl} />
      )
    : (
      <ImageGrid images={images} pageUrl={pageUrl} />
      )
