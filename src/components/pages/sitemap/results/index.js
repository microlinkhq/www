import React, { useEffect, useRef } from 'react'
import { theme, layout } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { useClipboard } from 'components/hook/use-clipboard'
import { formatNumber } from 'helpers/format-number'
import { saveBlob } from 'helpers/save-blob'
import { UnreadSitemaps } from './unread-sitemaps'
import { UrlList } from './url-list'

const toText = pages => pages.map(({ url }) => url).join('\n')

const downloadTxt = pages => {
  const blob = new Blob([toText(pages)], { type: 'text/plain' })
  saveBlob(blob, 'sitemap-urls.txt')
}

const countOf = ({ total, pages, cursor }) => {
  const listed = formatNumber(pages.length)
  if (cursor) return `${listed} of ${formatNumber(total)} pages`
  return pages.length === 1 ? '1 page' : `${listed} pages`
}

const emptyMessageFor = ({ include }) =>
  include
    ? `No page matches ${include}. Use * for any text, such as /blog/*.`
    : 'No pages found on this site.'

export const announcementOf = (sitemap, filters) =>
  sitemap.pages.length > 0 ? countOf(sitemap) : emptyMessageFor(filters)

const ActionButton = props => <Button type='button' {...props} />

const Actions = ({ pages, isPartial }) => {
  const [ClipboardComponent, toClipboard] = useClipboard()

  return (
    <Flex css={theme({ gap: 2, flexShrink: 0 })}>
      <ClipboardComponent />
      <ActionButton
        onClick={() => {
          toClipboard({
            copy: toText(pages),
            text: `${formatNumber(pages.length)} URLs copied`
          })
        }}
      >
        {isPartial ? 'Copy loaded' : 'Copy all'}
      </ActionButton>
      <ActionButton onClick={() => downloadTxt(pages)}>
        {isPartial ? 'Download loaded' : 'Download'}
      </ActionButton>
    </Flex>
  )
}

const LoadMore = ({ isLoading, error, onLoadMore }) => (
  <>
    {error && (
      <ToolError
        framed
        error={error}
        onRetry={onLoadMore}
        fallback={error.message}
        source='sitemap'
      />
    )}
    <Flex css={theme({ mt: 3, justifyContent: 'center' })}>
      <ActionButton loading={isLoading} onClick={onLoadMore}>
        Load more
      </ActionButton>
    </Flex>
  </>
)

const useFocusAfterLastPage = cursor => {
  const ref = useRef(null)
  const hadCursorRef = useRef(false)

  useEffect(() => {
    if (hadCursorRef.current && !cursor) ref.current.focus()
    hadCursorRef.current = Boolean(cursor)
  }, [cursor])

  return ref
}

const Pages = ({ site, sitemap, isLoadingMore, moreError, onLoadMore }) => {
  const countRef = useFocusAfterLastPage(sitemap.cursor)
  const hasDates = sitemap.pages.some(({ lastmod }) => lastmod)

  return (
    <>
      <Flex
        css={theme({
          alignItems: ['flex-start', 'center'],
          justifyContent: 'space-between',
          gap: 2,
          mb: 3,
          flexWrap: 'wrap',
          px: [2, 0]
        })}
      >
        <Box css={theme({ minWidth: 0 })}>
          <Text
            ref={countRef}
            tabIndex={-1}
            css={theme({
              fontWeight: 'bold',
              fontVariantNumeric: 'tabular-nums'
            })}
          >
            {countOf(sitemap)}
          </Text>
          <Text
            css={theme({
              fontSize: 1,
              color: 'black60',
              mt: 1,
              overflowWrap: 'anywhere'
            })}
          >
            {hasDates
              ? `On ${site}, with the last change date.`
              : `On ${site}.`}
          </Text>
        </Box>
        <Actions pages={sitemap.pages} isPartial={Boolean(sitemap.cursor)} />
      </Flex>
      <Box
        css={theme({
          border: 1,
          borderColor: 'black10',
          borderRadius: 3,
          overflow: 'hidden',
          bg: 'white'
        })}
      >
        <UrlList pages={sitemap.pages} />
      </Box>
      {sitemap.cursor && (
        <LoadMore
          isLoading={isLoadingMore}
          error={moreError}
          onLoadMore={onLoadMore}
        />
      )}
    </>
  )
}

export const Results = ({ filters, ...props }) => {
  const { pages, errors } = props.sitemap

  return (
    <Box
      css={theme({
        mt: 4,
        width: '100%',
        maxWidth: layout.small,
        minWidth: 0,
        mx: 'auto'
      })}
    >
      {pages.length > 0
        ? (
          <Pages {...props} />
          )
        : (
          <Text
            as='p'
            css={theme({ fontSize: 1, color: 'black80', textAlign: 'center' })}
          >
            {emptyMessageFor(filters)}
          </Text>
          )}
      {errors.length > 0 && <UnreadSitemaps errors={errors} />}
    </Box>
  )
}
