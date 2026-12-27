import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import ArrowLink from 'components/patterns/ArrowLink'
import { ToolSheet } from 'components/patterns/Tools/ToolSurface'
import { ValueList } from 'components/patterns/Tools/ValueList'
import { useClipboard } from 'components/hook/use-clipboard'
import { hostnameOf } from 'helpers/extract-domain'
import { trackEvent } from 'helpers/gtag'
import { saveBlob } from 'helpers/save-blob'

const CSV_TYPE = 'text/csv;charset=utf-8'

const Nothing = ({ children }) => (
  <ToolSheet css={theme({ p: 4, bg: 'white', textAlign: 'center' })}>
    <Text as='p' css={theme({ fontSize: 1, color: 'black60' })}>
      {children}
    </Text>
  </ToolSheet>
)

const MetadataList = ({ items }) => (
  <ToolSheet css={theme({ bg: 'white' })}>
    <Box as='dl' css={theme({ m: 0, maxHeight: '360px', overflowY: 'auto' })}>
      {items.map(({ field, value }) => (
        <Flex
          key={field}
          css={theme({
            gap: 3,
            px: 3,
            py: 2,
            borderBottom: 1,
            borderBottomColor: 'black05',
            fontFamily: 'sans',
            fontSize: 1
          })}
        >
          <Box
            as='dt'
            css={theme({ flexShrink: 0, width: '96px', color: 'black60' })}
          >
            {field}
          </Box>
          <Box
            as='dd'
            css={theme({ m: 0, minWidth: 0, overflowWrap: 'anywhere' })}
          >
            {value}
          </Box>
        </Flex>
      ))}
    </Box>
  </ToolSheet>
)

const copyOf = (kind, result) =>
  kind.toCsvOf
    ? kind
      .itemsOf(result)
      .map(({ value }) => value)
      .join('\n')
    : JSON.stringify(
      Object.fromEntries(
        kind.itemsOf(result).map(({ field, value }) => [field, value])
      ),
      null,
      2
    )

export const ResultPanel = ({ kind, result }) => {
  const [ClipboardComponent, toClipboard] = useClipboard()

  if (kind.sizeOf(result) === 0) { return <Nothing>{kind.nothing(result)}</Nothing> }

  const items = kind.itemsOf(result)

  const copyOne = (value, onSettled) => {
    trackEvent('scraping tool copy', { kind: kind.key })
    toClipboard({ copy: value, text: 'Copied', onSettled })
  }

  const copyAll = () => {
    trackEvent('scraping tool copy all', { kind: kind.key })
    toClipboard({
      copy: copyOf(kind, result),
      text: `Copied ${kind.summaryOf(result)}`
    })
  }

  const downloadCsv = () => {
    trackEvent('scraping tool download csv', { kind: kind.key })
    saveBlob(
      new Blob([kind.toCsvOf(result)], { type: CSV_TYPE }),
      `${hostnameOf(result.pageUrl)}-${kind.key}.csv`
    )
  }

  return (
    <>
      <ClipboardComponent />
      {kind.toCsvOf
        ? (
          <ValueList items={items} onCopy={copyOne} />
          )
        : (
          <MetadataList items={items} />
          )}
      <Flex
        css={theme({ pt: 3, gap: 2, flexWrap: 'wrap', alignItems: 'center' })}
      >
        <Button type='button' onClick={copyAll}>
          {kind.toCsvOf ? 'Copy all' : 'Copy JSON'}
        </Button>
        {kind.toCsvOf && (
          <Button type='button' onClick={downloadCsv}>
            Download CSV
          </Button>
        )}
        {kind.key === 'images' && (
          <ArrowLink
            href={`/tools/image-extractor?url=${encodeURIComponent(
              result.pageUrl
            )}`}
          >
            Save the files
          </ArrowLink>
        )}
      </Flex>
    </>
  )
}
