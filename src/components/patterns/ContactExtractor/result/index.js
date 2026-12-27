import React from 'react'
import { layout, theme } from 'theme'
import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import ArrowLink from 'components/patterns/ArrowLink'
import { CARD_MARGIN_ON_TABLET } from 'components/patterns/Tools/side-margin'
import { ToolSurface } from 'components/patterns/Tools/ToolSurface'
import { ValueList } from 'components/patterns/Tools/ValueList'
import { useClipboard } from 'components/hook/use-clipboard'
import { csvName } from 'helpers/contacts'
import { toCsv } from 'helpers/csv'
import { hostnameOf } from 'helpers/extract-domain'
import { scrapingHref } from 'helpers/scraping-href'
import { trackEvent } from 'helpers/gtag'
import { saveBlob } from 'helpers/save-blob'
import { countOf, otherKind, resultHref } from '../kinds'

const CSV_TYPE = 'text/csv;charset=utf-8'

const OtherContacts = ({ tool, result }) => {
  const other = otherKind(tool.kind)
  if (result[other.key].length === 0) return null

  return (
    <Text as='p' css={theme({ fontSize: 1 })}>
      <Link
        href={resultHref(other, result)}
        onClick={() => trackEvent(`${tool.eventName} open ${other.key}`)}
      >
        {countOf(other, result)} also found
      </Link>
    </Text>
  )
}

const NothingFound = ({ tool, result }) => (
  <ToolSurface
    css={theme({
      mt: 4,
      mx: CARD_MARGIN_ON_TABLET,
      px: [3, 4],
      py: [4, 5],
      textAlign: 'center'
    })}
  >
    <Text as='h2' css={theme({ fontWeight: 'bold' })}>
      No {tool.kind.many} found
    </Text>
    <Text as='p' css={theme({ py: 2, fontSize: 1, color: 'black60' })}>
      {tool.explainNothing(result)}
    </Text>
    <OtherContacts tool={tool} result={result} />
  </ToolSurface>
)

const Found = ({ tool, result }) => {
  const [ClipboardComponent, toClipboard] = useClipboard()
  const { kind, eventName, privacyNote } = tool
  const { pageUrl, [kind.key]: values } = result

  const copyOne = (value, onSettled) => {
    trackEvent(`${eventName} copy`)
    toClipboard({ copy: value, text: `Copied ${value}`, onSettled })
  }

  const copyAll = () => {
    trackEvent(`${eventName} copy all`)
    toClipboard({
      copy: values.join('\n'),
      text: `Copied ${countOf(kind, result)}`
    })
  }

  const downloadCsv = () => {
    trackEvent(`${eventName} download csv`)
    saveBlob(
      new Blob(
        [
          toCsv(
            [kind.csvColumn],
            values.map(value => [value])
          )
        ],
        { type: CSV_TYPE }
      ),
      csvName(kind.many, pageUrl)
    )
  }

  return (
    <Box
      css={theme({
        mt: 4,
        mx: 'auto',
        px: [3, 3, 0],
        width: '100%',
        minWidth: 0,
        maxWidth: layout.small
      })}
    >
      <ClipboardComponent />
      <Flex
        css={theme({
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 3,
          pb: 3
        })}
      >
        <Text
          as='h2'
          css={theme({
            minWidth: 0,
            fontWeight: 'bold',
            fontVariantNumeric: 'tabular-nums',
            overflowWrap: 'anywhere'
          })}
        >
          {countOf(kind, result)}{' '}
          {pageUrl ? `on ${hostnameOf(pageUrl)}` : 'in your text'}
        </Text>
        <Flex css={theme({ gap: 2, flexWrap: 'wrap' })}>
          <Button type='button' onClick={copyAll}>
            Copy all
          </Button>
          <Button type='button' variant='featured' onClick={downloadCsv}>
            Download CSV
          </Button>
        </Flex>
      </Flex>
      <ValueList items={values.map(value => ({ value }))} onCopy={copyOne} />
      <Flex
        css={theme({
          pt: 3,
          gap: 3,
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          fontSize: 1
        })}
      >
        <OtherContacts tool={tool} result={result} />
        {pageUrl && (
          <ArrowLink href='#api'>See the API call behind it</ArrowLink>
        )}
      </Flex>
      {pageUrl && (
        <Flex css={theme({ pt: 2, fontSize: 1 })}>
          <ArrowLink href={scrapingHref(pageUrl)}>
            Need links or images too?
          </ArrowLink>
        </Flex>
      )}
      <Text as='p' css={theme({ pt: 3, fontSize: 0, color: 'black60' })}>
        {privacyNote}
      </Text>
    </Box>
  )
}

export const ContactsResult = ({ tool, result }) => {
  const Result = result[tool.kind.key].length === 0 ? NothingFound : Found
  return <Result tool={tool} result={result} />
}
