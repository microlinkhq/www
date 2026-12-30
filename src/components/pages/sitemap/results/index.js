import React, { useEffect, useRef } from 'react'
import { theme, layout } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { useClipboard } from 'components/hook/use-clipboard'
import { formatNumber, pluralize } from 'helpers/format-number'
import { saveBlob } from 'helpers/save-blob'
import { isPartial } from 'helpers/sitemap'
import { UnreadSitemaps } from './unread-sitemaps'
import { UrlList } from './url-list'

const toText = pages => pages.map(({ url }) => url).join('\n')

const downloadTxt = pages => {
  const blob = new Blob([toText(pages)], { type: 'text/plain' })
  saveBlob(blob, 'sitemap-urls.txt')
}

const isCutShort = ({ total, pages }) => pages.length < total

const isUnfinished = sitemap =>
  Boolean(sitemap.cursor) || isPartial(sitemap) || isCutShort(sitemap)

const countOf = sitemap => {
  const { total, pages } = sitemap
  if (total > pages.length) {
    return `${formatNumber(pages.length)} of ${formatNumber(total)} pages`
  }
  const count = pluralize(pages.length, 'page')
  return isUnfinished(sitemap) ? `${count} so far` : count
}

const emptyMessageFor = (sitemap, { include }) => {
  if (isPartial(sitemap)) return 'The site was too slow to list its pages.'
  const isAllRead = sitemap.errors.length === 0
  if (include) {
    return isAllRead
      ? `No page matches ${include}. Use * for any text, such as /blog/*.`
      : `No page matches ${include} in what could be read.`
  }
  return isAllRead
    ? 'No pages found on this site.'
    : 'No page of this site could be listed.'
}

export const announcementOf = (sitemap, filters) =>
  sitemap.pages.length > 0
    ? countOf(sitemap)
    : emptyMessageFor(sitemap, filters)

const ActionButton = props => <Button type='button' {...props} />

const Actions = ({ pages, hasMore }) => {
  const [ClipboardComponent, toClipboard] = useClipboard()

  return (
    <Flex css={theme({ gap: 2, flexShrink: 0 })}>
      <ClipboardComponent />
      <ActionButton
        onClick={() => {
          toClipboard({
            copy: toText(pages),
            text: `${pluralize(pages.length, 'URL')} copied`
          })
        }}
      >
        {hasMore ? 'Copy loaded' : 'Copy all'}
      </ActionButton>
      <ActionButton onClick={() => downloadTxt(pages)}>
        {hasMore ? 'Download loaded' : 'Download'}
      </ActionButton>
    </Flex>
  )
}

const LoadMore = ({
  needsRepeat,
  isLoading,
  error,
  onLoadMore,
  onRetryLoad
}) => (
  <>
    {needsRepeat && (
      <Text
        as='p'
        css={theme({
          m: 0,
          pt: 3,
          fontSize: 1,
          color: 'black80',
          textAlign: 'center'
        })}
      >
        The site did not send everything. Reading it again can find more pages,
        and uses one more request.
      </Text>
    )}
    {error && (
      <ToolError
        framed
        error={error}
        onRetry={onRetryLoad}
        fallback={error.message}
        source='sitemap'
      />
    )}
    <Flex css={theme({ mt: 3, justifyContent: 'center' })}>
      <ActionButton loading={isLoading} onClick={onLoadMore}>
        {needsRepeat ? 'Read again' : 'Load more'}
      </ActionButton>
    </Flex>
  </>
)

const focusIfFree = node => {
  const { activeElement, body } = node.ownerDocument
  if (activeElement === body) node.focus()
}

const useFocusAfterLastPage = canLoadMore => {
  const ref = useRef(null)
  const couldLoadMoreRef = useRef(false)

  useEffect(() => {
    if (couldLoadMoreRef.current && !canLoadMore) focusIfFree(ref.current)
    couldLoadMoreRef.current = canLoadMore
  }, [canLoadMore])

  return ref
}

const Pages = ({ site, sitemap, countRef }) => {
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
        <Actions pages={sitemap.pages} hasMore={isUnfinished(sitemap)} />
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
    </>
  )
}

export const Results = ({
  site,
  sitemap,
  filters,
  needsRepeat,
  isLoadingMore,
  moreError,
  onLoadMore,
  onRetryLoad
}) => {
  const { pages, errors, cursor } = sitemap
  const canLoadMore = needsRepeat || Boolean(cursor)
  const outcomeRef = useFocusAfterLastPage(canLoadMore)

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
          <Pages site={site} sitemap={sitemap} countRef={outcomeRef} />
          )
        : (
          <Text
            as='p'
            ref={outcomeRef}
            tabIndex={-1}
            css={theme({ fontSize: 1, color: 'black80', textAlign: 'center' })}
          >
            {emptyMessageFor(sitemap, filters)}
          </Text>
          )}
      {canLoadMore && (
        <LoadMore
          needsRepeat={needsRepeat}
          isLoading={isLoadingMore}
          error={moreError}
          onLoadMore={onLoadMore}
          onRetryLoad={onRetryLoad}
        />
      )}
      {isCutShort(sitemap) && !canLoadMore && (
        <Text
          as='p'
          css={theme({
            m: 0,
            pt: 3,
            fontSize: 1,
            color: 'black80',
            textAlign: 'center'
          })}
        >
          The site changed or stopped answering before the end of the list.
          Reload this page later to list it again.
        </Text>
      )}
      {errors.length > 0 && <UnreadSitemaps errors={errors} />}
    </Box>
  )
}
