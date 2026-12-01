import { trackEvent } from 'helpers/gtag'
import { uniqueNames } from 'helpers/zip-files'
import { useZipDownload } from 'components/hook/use-zip-download'
import { borders, colors, layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React, { useState, useCallback, useEffect, useRef } from 'react'
import { Camera, Download, Globe, Settings } from 'lucide-react'
import microlink from 'helpers/microlink'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import { useFocusOnMount } from 'components/hook/use-focus-on-mount'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'

import Caption from 'components/patterns/Caption/Caption'
import { ScreenshotExtensionBanner } from 'components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import Faq from 'components/patterns/Faq/Faq'
import Layout from 'components/patterns/Layout'

import { useForcedError } from 'components/hook/use-forced-error'
import { BatchTotals } from 'components/pages/screenshot/tool/bulk-tool/BatchSummary'
import { BulkToolSection } from 'components/pages/screenshot/tool/bulk-tool/BulkToolSection'
import { DonePreview } from 'components/pages/screenshot/tool/bulk-tool/DonePreview'
import {
  FailedRequest,
  FailedRequests
} from 'components/pages/screenshot/tool/bulk-tool/FailedRequests'
import {
  BatchUpgradePrompt,
  FailureHeading,
  PartialDownload
} from 'components/pages/screenshot/tool/bulk-tool/FailureSummary'
import { GenerateBar } from 'components/pages/screenshot/tool/bulk-tool/GenerateBar'
import { HistoryEntry } from 'components/pages/screenshot/tool/bulk-tool/HistoryEntry'
import { HistoryPanel } from 'components/pages/screenshot/tool/bulk-tool/HistoryPanel'
import { HistoryToolbar } from 'components/pages/screenshot/tool/bulk-tool/HistoryToolbar'
import { IdlePreview } from 'components/pages/screenshot/tool/bulk-tool/IdlePreview'
import { ProcessingPreview } from 'components/pages/screenshot/tool/bulk-tool/ProcessingPreview'
import {
  RESULT_ANIM_MS,
  ResultsList,
  VISIBLE_RESULTS
} from 'components/pages/screenshot/tool/bulk-tool/ResultsList'
import { SuccessSummary } from 'components/pages/screenshot/tool/bulk-tool/SuccessSummary'
import { UrlListField } from 'components/pages/screenshot/tool/bulk-tool/UrlListField'
import {
  createSkippedResult,
  getResponseDetails
} from 'components/pages/screenshot/tool/bulk-tool/batch-results'
import { formatFileSize } from 'components/pages/screenshot/tool/bulk-tool/format'
import {
  addHistoryEntry,
  dropExpiredEntries
} from 'components/pages/screenshot/tool/bulk-tool/history-entries'
import {
  MAX_URLS,
  validateUrls
} from 'components/pages/screenshot/tool/bulk-tool/url-list'
import { useBatch } from 'components/pages/screenshot/tool/bulk-tool/use-batch'
import { useHistoryPreview } from 'components/pages/screenshot/tool/bulk/use-history-preview'
import { useHistorySelection } from 'components/pages/screenshot/tool/bulk-tool/use-history-selection'
import { useLocalStorage } from 'components/hook/use-local-storage'
import { useConfirmationTimeout } from 'components/pages/screenshot/tool/bulk-tool/use-confirmation-timeout'
import { useScrollToNewest } from 'components/pages/screenshot/tool/bulk-tool/use-scroll-to-newest'
import { useUrlList } from 'components/pages/screenshot/tool/bulk-tool/use-url-list'
import {
  isRateLimited,
  normalizeApiError,
  upgradeErrorFor
} from 'helpers/api-error'
import { CDN_EDGES } from 'helpers/cdn-edges'
import { buildSdkQuery } from 'components/patterns/NerdStats/NerdStats'

import {
  PanelSection,
  OptionLabel,
  PreviewCanvas,
  PanelRibbonLayout,
  SegmentedControl,
  ApiDocsCard,
  createThumbnail,
  PreviewDisplay,
  FORMAT_OPTIONS
} from 'components/pages/screenshot'
import { createHistoryEntry } from 'components/pages/screenshot/tool/bulk/history-entry'
import { getRequestOptions } from 'components/pages/screenshot/tool/bulk/request-options'
import { ViewportField } from 'components/pages/screenshot/tool/bulk/viewport-field'
import { FreeToolNote } from 'components/pages/screenshot/tool/free-tool-note'
import { HowItWorks } from 'components/pages/screenshot/tool/how-it-works'
import { ApiBanner } from 'components/pages/screenshot/tool/api-banner'
import { ApiFeatures } from 'components/pages/screenshot/tool/api-features'
import { ReasonsToUse } from 'components/pages/screenshot/tool/reasons-to-use'
import {
  SCREENSHOT_SETTINGS,
  SettingCheckbox,
  SettingsSection
} from 'components/pages/screenshot/tool/settings'
import { UseCases } from 'components/pages/screenshot/tool/use-cases'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

/* ─── Constants ────────────────────────────────────────── */

const DEVICES = {
  desktop: { width: 1920, height: 1080 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 393, height: 852 }
}

const SCREENSHOT_HISTORY_KEY = 'screenshot-history/bulk'

const DEVICE_OPTIONS = [
  { value: 'desktop', label: 'Desktop' },
  { value: 'tablet', label: 'Tablet' },
  { value: 'mobile', label: 'Mobile' }
]

const FEATURES_LIST = [
  {
    title: 'Batch Processing',
    description:
      'Paste up to 25 URLs and capture them all in sequence. Real-time progress tracking shows each screenshot as it completes.'
  },
  {
    title: 'One-Click ZIP Download',
    description:
      'All screenshots are packaged into a single ZIP file automatically. Select individual images or download them all at once.'
  },
  {
    title: '24h Local History',
    description:
      'Every batch is saved to your browser for 24 hours. Re-download, review, or re-run any previous capture without starting over.'
  }
]

const HOW_IT_WORKS = [
  {
    icon: Globe,
    title: 'Paste your URLs',
    description: 'Add up to 25 URLs at once, one per line or comma-separated.'
  },
  {
    icon: Settings,
    title: 'Configure Options',
    description: 'Choose from desktop, tablet, or mobile viewports.'
  },
  {
    icon: Camera,
    title: 'Generate Screenshots',
    description:
      'Click the button and watch them captured one by one in real time.'
  },
  {
    icon: Download,
    title: 'Download ZIP',
    description:
      'Get all your screenshots in a single ZIP file saved to your desktop.'
  }
]

const REASON_TO_USE = [
  {
    title: 'Capture multiple URLs at once',
    description: (
      <>
        Paste up to 25 URLs and generate all screenshots in one batch. No need
        to capture them one by one — save hours of repetitive manual work. Need
        a single URL instead? Use the{' '}
        <Link href='/tools/website-screenshot'>website screenshot tool</Link>.
      </>
    )
  },
  {
    title: 'Get all images as a ZIP',
    description: (
      <>
        All your bulk screenshots are packaged into a single ZIP file that
        downloads automatically. Choose between{' '}
        <Link href='/docs/guides/screenshot/customizing-output#output-format'>
          PNG or JPG output
        </Link>{' '}
        — ready to share with your team, archive, or use in your workflow.
      </>
    )
  },
  {
    title: 'Free + No login required',
    description: `Take up to ${KEYLESS_REQUESTS_PER_DAY} bulk website screenshots per day for free. No account needed, no credit card, no watermarks on your images.`
  },
  {
    title: 'Desktop, tablet, and mobile',
    description: (
      <>
        Choose from preset device viewports or enter custom dimensions. Capture
        how any website looks on every screen size in a single batch. For
        pixel-perfect phone emulation, try the{' '}
        <Link href='/tools/website-screenshot/mobile'>
          mobile screenshot tool
        </Link>
        .
      </>
    )
  },
  {
    title: 'Full-page screenshots',
    description: (
      <>
        Capture the entire page from top to bottom, not just the visible
        viewport. Useful for long landing pages, documentation sites, or full
        website audits. See our dedicated{' '}
        <Link href='/tools/website-screenshot/full-page'>
          full-page screenshot tool
        </Link>{' '}
        for single-URL captures.
      </>
    )
  },
  {
    title: 'Block ads and cookie banners',
    description: (
      <>
        Automatically remove ads and cookie consent popups before capturing. Get
        clean, professional screenshots of every page without visual clutter.
        Learn more in the{' '}
        <Link href='/docs/guides/screenshot/page-interaction#start-with-the-cleanest-page'>
          browser settings guide
        </Link>
        .
      </>
    )
  }
]

const AnimatedResultsList = ({ results }) => {
  const [displayItems, setDisplayItems] = useState([])
  const processedRef = useRef(0)

  useEffect(() => {
    if (results.length === 0) {
      setDisplayItems([])
      processedRef.current = 0
      return
    }

    const count = results.length
    const prev = processedRef.current
    if (count <= prev) return

    setDisplayItems(current => {
      const active = current.filter(it => !it.exiting)
      const additions = results.slice(prev, count).map((r, i) => ({
        data: r,
        id: prev + i,
        entering: true,
        exiting: false
      }))

      const all = [...active, ...additions]
      const overflow = all.length - VISIBLE_RESULTS
      if (overflow > 0) {
        for (let i = 0; i < overflow; i++) {
          all[i] = { ...all[i], exiting: true, entering: false }
        }
      }

      return all
    })

    processedRef.current = count

    const timer = setTimeout(() => {
      setDisplayItems(prev =>
        prev.filter(it => !it.exiting).map(it => ({ ...it, entering: false }))
      )
    }, RESULT_ANIM_MS)

    return () => clearTimeout(timer)
  }, [results.length])

  return (
    <ResultsList
      displayItems={displayItems}
      successColor='#22c55e'
      failureColor='#ef4444'
      formatDuration={formatDuration}
    />
  )
}

/* ─── Options Panel ────────────────────────────────────── */

const OptionsPanel = ({
  options,
  setOptions,
  onSubmit,
  isLoading,
  bulkProgress
}) => {
  const focusOnMount = useFocusOnMount()
  const { detectedUrls, urlError, setUrlError, handleUrlsChange, handlePaste } =
    useUrlList(options.urlsText, setOptions)
  const [viewportError, setViewportError] = useState('')

  const handleSubmit = useCallback(() => {
    const { normalized, error } = validateUrls(detectedUrls)
    if (error) {
      setUrlError(error)
      return
    }

    const width = Number(options.customWidth) || 1920
    const height = Number(options.customHeight) || 1080
    const perimeter = width + height

    if (perimeter > 8000) {
      setViewportError(
        'Viewport perimeter (width + height) is too big. Please use 8000px or less.'
      )
      return
    }

    setUrlError('')
    setViewportError('')
    onSubmit(normalized)
  }, [
    detectedUrls,
    options.customWidth,
    options.customHeight,
    onSubmit,
    setUrlError
  ])

  const handleDeviceChange = useCallback(
    val => {
      const device = DEVICES[val]
      if (device) {
        setOptions(prev => ({
          ...prev,
          device: val,
          customWidth: String(device.width),
          customHeight: String(device.height)
        }))
      }
    },
    [setOptions]
  )

  return (
    <Box
      css={theme({
        p: [3, 4],
        border: 1,
        borderColor: 'black10',
        borderRadius: 3
      })}
    >
      <UrlListField
        id='ws-urls'
        errorId='ws-url-error'
        focusOnMount={focusOnMount}
        urlsText={options.urlsText}
        detectedUrls={detectedUrls}
        urlError={urlError}
        isLoading={isLoading}
        handleUrlsChange={handleUrlsChange}
        handlePaste={handlePaste}
        handleSubmit={handleSubmit}
      />

      {/* ── Settings Groups (Ribbon on tablet) ── */}
      <PanelRibbonLayout>
        {/* ── Display Settings ────────────────── */}
        <PanelSection>
          <Box css={theme({ pb: '12px' })}>
            <OptionLabel as='span'>Device</OptionLabel>
            <SegmentedControl
              name='Device'
              options={DEVICE_OPTIONS}
              value={options.device}
              onChange={handleDeviceChange}
            />
          </Box>

          <ViewportField
            options={options}
            setOptions={setOptions}
            viewportError={viewportError}
            setViewportError={setViewportError}
          />

          <SettingCheckbox
            name='fullPage'
            label='Full page screenshot'
            options={options}
            setOptions={setOptions}
          />
        </PanelSection>

        {/* ── Output Settings ─────────────────── */}
        <PanelSection>
          <Box>
            <OptionLabel as='span'>Format</OptionLabel>
            <SegmentedControl
              name='Format'
              options={FORMAT_OPTIONS}
              value={options.type}
              onChange={val => setOptions(prev => ({ ...prev, type: val }))}
            />
          </Box>
        </PanelSection>

        {/* ── Advanced ────────────────────────── */}
        <SettingsSection
          title='Advanced'
          settings={SCREENSHOT_SETTINGS}
          options={options}
          setOptions={setOptions}
        />
      </PanelRibbonLayout>

      <GenerateBar
        handleSubmit={handleSubmit}
        isLoading={isLoading}
        loadingLabel={
          <>
            Capturing {bulkProgress.current} of {bulkProgress.total}…
          </>
        }
      >
        {detectedUrls.length > 1
          ? `Generate ${Math.min(detectedUrls.length, MAX_URLS)} screenshots`
          : 'Generate screenshot'}
      </GenerateBar>
    </Box>
  )
}

/* ─── Screenshot History ──────────────────────────────── */

const formatDuration = (ms, { forceSeconds = false } = {}) => {
  if (ms == null) return null
  const totalSeconds = ms / 1000
  if (!forceSeconds && totalSeconds >= 60) {
    const mins = Math.floor(totalSeconds / 60)
    const secs = Math.round(totalSeconds % 60)
    return `${mins}m ${secs}s`
  }
  return `${totalSeconds.toFixed(3)} seconds`
}

const getScreenshotName = sourceUrl => {
  try {
    return new URL(sourceUrl).hostname.replace(/\./g, '-')
  } catch {
    return 'screenshot'
  }
}

const CONFIRMING_STYLE = {
  color: '#dc2626',
  borderColor: '#dc2626',
  background: '#fef2f2'
}

const ScreenshotHistory = ({
  entries,
  activeId,
  onSelect,
  onDelete,
  disabled,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onDeselectAll,
  onDownloadZip,
  onDeleteSelected,
  isZipping,
  zipError
}) => {
  const scrollRef = useScrollToNewest(entries)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  useConfirmationTimeout({ confirmingDelete, setConfirmingDelete })

  useEffect(() => {
    setConfirmingDelete(false)
  }, [selectedIds])

  if (!entries || entries.length === 0) return null

  return (
    <HistoryPanel
      title='Recent screenshots'
      listLabel='Screenshot history'
      entriesCount={entries.length}
      zipError={zipError}
      scrollRef={scrollRef}
      toolbar={
        <HistoryToolbar
          itemsName='screenshots'
          entriesCount={entries.length}
          selectedCount={selectedIds.length}
          confirmingDelete={confirmingDelete}
          setConfirmingDelete={setConfirmingDelete}
          confirmingStyle={CONFIRMING_STYLE}
          disabled={disabled}
          onSelectAll={onSelectAll}
          onDeselectAll={onDeselectAll}
          onDownloadZip={onDownloadZip}
          onDeleteSelected={onDeleteSelected}
          isZipping={isZipping}
        />
      }
    >
      {entries.map(entry => (
        <HistoryEntry
          key={entry.id}
          entry={entry}
          itemName='screenshot'
          previewName='Screenshot'
          thumbnail={entry.thumbnail || entry.screenshot.url}
          isActive={entry.id === activeId}
          isSelected={selectedIds.includes(entry.id)}
          disabled={disabled}
          onSelect={onSelect}
          onDelete={onDelete}
          onToggleSelect={onToggleSelect}
          style={disabled ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
        >
          {entry.settings.customWidth}&times;
          {entry.settings.customHeight}
          {entry.settings.fullPage ? ' · Full page' : ''}
        </HistoryEntry>
      ))}
    </HistoryPanel>
  )
}

/* ─── Bulk Preview Panel ──────────────────────────────── */

const SUCCESS_BACKGROUND =
  'linear-gradient(225deg, #22c55e22 0%, #16a34a22 100%)'
const FAILURE_BACKGROUND =
  'linear-gradient(225deg, #f59e0b22 0%, #d9770622 100%)'

const formatTotalTime = ms => ms != null && `Total time: ${formatDuration(ms)}`

const FailureSummary = ({
  bulkResults,
  bulkTotalMs,
  bulkTotalBytes,
  successCount,
  failedResults,
  onDownloadZip,
  isZipping,
  zipError
}) => (
  <>
    <FailureHeading iconColor='#f59e0b' iconBackground={FAILURE_BACKGROUND}>
      {successCount} of {bulkResults.length} screenshots ready
    </FailureHeading>
    <PartialDownload
      successCount={successCount}
      fileLabel={successCount === 1 ? 'image' : 'images'}
      onDownloadZip={onDownloadZip}
      isZipping={isZipping}
      zipError={zipError}
    />
    <FailedRequests>
      {failedResults.map((r, i) => (
        <FailedRequest
          key={`${r.url}-${i}`}
          r={r}
          isLast={i === failedResults.length - 1}
          iconColor='#ef4444'
          iconMarginTop='5px'
        />
      ))}
    </FailedRequests>
    <BatchUpgradePrompt
      upgradeError={upgradeErrorFor(failedResults)}
      source='website-screenshot-bulk'
    />
    <BatchTotals
      textColor='black30'
      totals={[formatFileSize(bulkTotalBytes), formatTotalTime(bulkTotalMs)]}
    />
  </>
)

const BulkPreview = ({
  bulkState,
  bulkProgress,
  bulkResults,
  bulkTotalMs,
  bulkTotalBytes,
  onDownloadZip,
  isZipping,
  zipError,
  onReset
}) => {
  const forcedError = useForcedError(null)
  const successCount = bulkResults.filter(r => r.success).length
  const failedResults = bulkResults.filter(r => !r.success)
  const hasRateLimit = failedResults.some(r => isRateLimited(r.error?.code))

  if (bulkState === 'idle') {
    return (
      <PreviewCanvas>
        <IdlePreview
          forcedError={forcedError}
          source='website-screenshot-bulk'
          icon={Camera}
          subtext={`Up to ${MAX_URLS} screenshots at once`}
        />
      </PreviewCanvas>
    )
  }

  if (bulkState === 'processing') {
    return (
      <PreviewCanvas>
        <ProcessingPreview
          title={
            <>
              Capturing screenshot {bulkProgress.current} of{' '}
              {bulkProgress.total}…
            </>
          }
          bulkProgress={bulkProgress}
          completedCount={bulkResults.length}
        >
          <AnimatedResultsList results={bulkResults} />
        </ProcessingPreview>
      </PreviewCanvas>
    )
  }

  return (
    <PreviewCanvas>
      <DonePreview
        hasRateLimit={hasRateLimit}
        onReset={onReset}
        resetLabel='Start a new batch of screenshots'
        resetText='Take more screenshots'
      >
        {failedResults.length === 0
          ? (
            <SuccessSummary
              iconColor='#22c55e'
              iconBackground={SUCCESS_BACKGROUND}
              title={
              bulkResults.length === 1
                ? 'Screenshot ready!'
                : `All ${bulkResults.length} screenshots ready!`
            }
              isZipping={isZipping}
              zipError={zipError}
              totals={[
                formatTotalTime(bulkTotalMs),
                formatFileSize(bulkTotalBytes)
              ]}
            />
            )
          : (
            <FailureSummary
              bulkResults={bulkResults}
              bulkTotalMs={bulkTotalMs}
              bulkTotalBytes={bulkTotalBytes}
              successCount={successCount}
              failedResults={failedResults}
              onDownloadZip={onDownloadZip}
              isZipping={isZipping}
              zipError={zipError}
            />
            )}
      </DonePreview>
    </PreviewCanvas>
  )
}

/* ─── Main Tool Section ────────────────────────────────── */

const INITIAL_OPTIONS = {
  urlsText: '',
  type: 'png',
  fullPage: false,
  adblock: true,
  cache: true,
  device: 'desktop',
  customWidth: '1920',
  customHeight: '1080'
}

const ScreenshotTool = () => {
  const [options, setOptions] = useState(INITIAL_OPTIONS)

  const {
    bulkState,
    setBulkState,
    bulkProgress,
    setBulkProgress,
    bulkResults,
    setBulkResults,
    bulkTotalMs,
    bulkTotalBytes,
    startBatch,
    resetBatch,
    finishBatch
  } = useBatch()

  const [history, setHistory] = useLocalStorage(SCREENSHOT_HISTORY_KEY, [])
  const [historyReady, setHistoryReady] = useState(false)
  const {
    activeHistoryId,
    setActiveHistoryId,
    selectedIds,
    setSelectedIds,
    handleHistoryDelete,
    handleToggleSelect,
    handleSelectAll,
    handleDeselectAll
  } = useHistorySelection(history, setHistory)
  const { isZipping, zipError, downloadZip, clearZipStatus } = useZipDownload(
    'microlink-screenshots.zip'
  )

  const {
    previewData,
    previewUrl,
    previewViewport,
    previewNerdStats,
    previewMqlQuery,
    previewResponseData,
    showNerdStats,
    setShowNerdStats,
    openPreview,
    clearPreview
  } = useHistoryPreview()

  useEffect(() => {
    setHistory(dropExpiredEntries)
    setHistoryReady(true)
  }, [setHistory])

  const downloadZipFromEntries = useCallback(
    selected => {
      const names = uniqueNames(
        selected.map(entry => getScreenshotName(entry.settings.url))
      )
      return downloadZip(
        selected.map((entry, index) => ({
          url: entry.screenshot?.url,
          filename: `${names[index]}.${entry.settings.type || 'png'}`
        }))
      )
    },
    [downloadZip]
  )

  const handleBulkSubmit = useCallback(
    async urls => {
      trackEvent('screenshot generate', { variant: 'bulk' })
      startBatch(urls.length)
      clearZipStatus()
      clearPreview()
      setShowNerdStats(false)

      const results = []
      const newEntryIds = []
      let hitRateLimit = false

      for (let i = 0; i < urls.length; i++) {
        const url = urls[i]
        setBulkProgress({
          current: i + 1,
          total: urls.length,
          currentUrl: url
        })

        if (hitRateLimit) {
          results.push(createSkippedResult(url))
          setBulkResults([...results])
          continue
        }

        const reqStart = Date.now()
        try {
          const mqlOpts = getRequestOptions(options)
          const mqlQuery = buildSdkQuery(url, mqlOpts)
          const response = await microlink.request(url, mqlOpts)
          const duration = Date.now() - reqStart
          const details = { ...getResponseDetails(response), mqlQuery }

          if (response?.data?.screenshot) {
            const { size_pretty: sizePretty, size: sizeBytes } =
              response.data.screenshot
            results.push({
              url,
              success: true,
              duration,
              sizePretty,
              sizeBytes,
              data: response.data,
              ...details
            })
            setBulkResults([...results])

            const entryId = `${Date.now()}-${i}`
            const thumbnail = await createThumbnail(
              response.data.screenshot.url,
              80,
              0.8
            )
            setHistory(prev =>
              addHistoryEntry(
                prev,
                createHistoryEntry({
                  id: entryId,
                  url,
                  data: response.data,
                  thumbnail,
                  details,
                  options
                })
              )
            )
            newEntryIds.push(entryId)
          } else {
            results.push({
              url,
              success: false,
              duration,
              error: { message: 'No screenshot returned' }
            })
            setBulkResults([...results])
          }
        } catch (err) {
          const duration = Date.now() - reqStart
          const apiErr = normalizeApiError.fromMql(
            err,
            'Failed to capture screenshot'
          )
          if (isRateLimited(apiErr.code)) hitRateLimit = true
          results.push({
            url,
            success: false,
            duration,
            error: apiErr
          })
          setBulkResults([...results])
        }
      }

      finishBatch(results)
      setSelectedIds(newEntryIds)

      const allSucceeded = results.every(r => r.success)
      if (allSucceeded && results.length > 0) {
        const successEntries = results
          .filter(r => r.success)
          .map((r, idx) => ({
            screenshot: r.data.screenshot,
            settings: {
              url: r.url,
              type: options.type
            },
            id: newEntryIds[idx]
          }))
        await downloadZipFromEntries(successEntries)
      }
    },
    [
      options,
      setBulkProgress,
      setBulkResults,
      startBatch,
      finishBatch,
      setHistory,
      setSelectedIds,
      downloadZipFromEntries,
      clearZipStatus,
      clearPreview,
      setShowNerdStats
    ]
  )

  const handleHistorySelect = useCallback(
    entry => {
      openPreview(entry)
      setActiveHistoryId(entry.id)
      setBulkState('history-preview')
    },
    [openPreview, setActiveHistoryId, setBulkState]
  )

  const handleDeleteSelected = useCallback(() => {
    if (selectedIds.length === 0) return
    setHistory(prev => {
      const items = Array.isArray(prev) ? prev : []
      return items.filter(entry => !selectedIds.includes(entry.id))
    })
    setActiveHistoryId(prev => (selectedIds.includes(prev) ? null : prev))
    setSelectedIds([])
  }, [selectedIds, setHistory, setActiveHistoryId, setSelectedIds])

  const handleDownloadZip = useCallback(async () => {
    const entries = Array.isArray(history) ? history : []
    const selected = entries.filter(e => selectedIds.includes(e.id))
    await downloadZipFromEntries(selected)
  }, [history, selectedIds, downloadZipFromEntries])

  const handleReset = useCallback(() => {
    resetBatch()
    clearZipStatus()
    clearPreview()
  }, [resetBatch, clearZipStatus, clearPreview])

  const isProcessing = bulkState === 'processing'

  return (
    <BulkToolSection
      optionsPanel={
        <OptionsPanel
          options={options}
          setOptions={setOptions}
          onSubmit={handleBulkSubmit}
          isLoading={isProcessing}
          bulkProgress={bulkProgress}
        />
      }
      preview={
        bulkState === 'history-preview' && previewData
          ? (
            <PreviewDisplay
              data={previewData}
              isLoading={false}
              error={null}
              onRetry={() => {}}
              url={previewUrl}
              viewportWidth={previewViewport.width}
              viewportHeight={previewViewport.height}
              nerdStats={previewNerdStats}
              mqlQuery={previewMqlQuery}
              responseData={previewResponseData}
              showNerdStats={showNerdStats}
              onToggleNerdStats={() => setShowNerdStats(prev => !prev)}
            />
            )
          : (
            <BulkPreview
              bulkState={bulkState}
              bulkProgress={bulkProgress}
              bulkResults={bulkResults}
              bulkTotalMs={bulkTotalMs}
              bulkTotalBytes={bulkTotalBytes}
              onDownloadZip={handleDownloadZip}
              isZipping={isZipping}
              zipError={zipError}
              onReset={handleReset}
            />
            )
      }
    >
      {historyReady && (
        <ScreenshotHistory
          entries={Array.isArray(history) ? history : []}
          activeId={activeHistoryId}
          onSelect={handleHistorySelect}
          onDelete={handleHistoryDelete}
          disabled={isProcessing}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onSelectAll={handleSelectAll}
          onDeselectAll={handleDeselectAll}
          onDownloadZip={handleDownloadZip}
          onDeleteSelected={handleDeleteSelected}
          isZipping={isZipping}
          zipError={zipError}
        />
      )}
    </BulkToolSection>
  )
}

/* ─── Hero Section ─────────────────────────────────────── */

const Hero = () => (
  <Flex
    as='section'
    id='hero'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      pt: [1],
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <Heading
      css={theme({
        px: [3, 3],
        maxWidth: layout.large
      })}
    >
      Bulk website screenshots tool
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [2, 2, 3, 3],
        px: 3,
        maxWidth: '100%'
      })}
    >
      Paste up to 25 URLs, capture every page at once, and download all
      screenshots as a ZIP
    </Caption>
  </Flex>
)

/* ─── How It Works ─────────────────────────────────────── */

const HowItWorksSection = () => (
  <HowItWorks title='How to take bulk website screenshots' steps={HOW_IT_WORKS}>
    <FreeToolNote question='How can a bulk screenshot tool be free?'>
      This tool is built on <b>Microlink's</b>{' '}
      <Link href='/screenshot'>screenshot API</Link>—the same infrastructure
      that processes millions of screenshots per week for paying customers. You
      get the same speed, quality, and reliability at no cost.
    </FreeToolNote>
    <ScreenshotExtensionBanner
      title='Need bigger batches? The Chrome extension captures 50 URLs'
      description={
        <>
          The <b>Microlink Web Page Screenshots</b> extension brings this bulk
          capture into Chrome&apos;s side panel — same viewports, full-page, and
          social-share frames, powered by the same{' '}
          <Link href='/screenshot'>Screenshot API</Link> — with every image
          bundled in a single ZIP.
        </>
      }
    />
  </HowItWorks>
)

/* ─── Use Cases ───────────────────────────────────────── */

const USE_CASES = [
  {
    title: 'For QA & site audits',
    items: [
      'Take a screenshot of all pages in a website for visual QA',
      'Compare before and after a redesign or deployment',
      'Document the current state of every page for stakeholders',
      'Catch layout issues across desktop, tablet, and mobile'
    ],
    link: {
      href: '/docs/guides/screenshot/troubleshooting',
      alt: 'Screenshot troubleshooting guide',
      text: 'Troubleshooting guide'
    }
  },
  {
    title: 'For digital marketers',
    items: [
      'Bulk screenshot competitor websites for analysis',
      'Archive landing pages for ad compliance records',
      'Create case study visuals with before/after shots',
      'Generate social media preview images at scale'
    ],
    link: {
      href: '/docs/guides/screenshot/embedding',
      alt: 'Embedding screenshots',
      text: 'Embedding guide'
    }
  },
  {
    title: 'For developers',
    items: [
      'Automate bulk website screenshots via REST API',
      'Integrate visual regression testing into CI/CD',
      'Generate thumbnail previews for multiple URLs',
      'Build screenshot workflows with the Microlink SDK'
    ],
    link: {
      href: '/docs/api/parameters/screenshot',
      alt: 'Screenshot API reference',
      text: 'API reference'
    }
  }
]

/* ─── Product Information (FAQ) ────────────────────────── */

const ProductInformation = () => (
  <Faq
    css={theme({
      fontSize: [1, 1, 1, 1],
      py: SECTION_VERTICAL_SPACING,
      bg: 'pinky',
      borderTop: `${borders[1]} ${colors.pinkest}`,
      borderBottom: `${borders[1]} ${colors.pinkest}`
    })}
    questions={[
      {
        question: 'Is this bulk website screenshot tool really free?',
        answer: (
          <>
            <div>
              Yes! You can take up to{' '}
              <b>{KEYLESS_REQUESTS_PER_DAY}&nbsp;bulk screenshots per day</b>{' '}
              for free, with no credit card or account required. Free
              screenshots include every feature —{' '}
              <Link href='/tools/website-screenshot/full-page'>
                full-page capture
              </Link>
              ,{' '}
              <Link href='/tools/website-screenshot/mobile'>
                device emulation
              </Link>
              , ad blocking, and PNG/JPG formats.
            </div>
            <div>
              Automating screenshots in an app or an AI agent? Use the{' '}
              <Link href='/screenshot'>Screenshot API</Link> with a developer
              API key to capture them from your code.
            </div>
          </>
        )
      },
      {
        question: 'How many URLs can I screenshot at once?',
        answer: (
          <>
            <div>
              You can capture up to <b>25&nbsp;URLs</b> in a single batch. Paste
              them one per line or comma-separated. Screenshots are processed
              sequentially and you can track progress in real time.
            </div>
            <div>
              All successful screenshots are packaged into a ZIP file that
              downloads automatically. They're also saved to your browser's
              local storage for 24&nbsp;hours so you can re-download anytime.
            </div>
          </>
        )
      },
      {
        question: 'Can I take a screenshot of all pages in a website?',
        answer: (
          <>
            <div>
              Yes. To screenshot all pages in a website, paste every URL you
              want to capture into the text area — one per line. The tool will
              process them all in order and deliver a ZIP with every screenshot.
              For pages behind a login, see the{' '}
              <Link href='/docs/guides/screenshot/private-pages'>
                private pages guide
              </Link>
              .
            </div>
            <div>
              If you need to automate this (e.g., feed URLs from a sitemap), use
              the{' '}
              <Link href='/docs/guides/screenshot'>
                Microlink screenshot API
              </Link>{' '}
              directly. You can parse your sitemap.xml, extract the URLs, and
              call the API for each one programmatically.
            </div>
          </>
        )
      },
      {
        question: 'What happens if some screenshots fail?',
        answer: (
          <>
            <div>
              If a screenshot fails, the tool continues with the remaining URLs.
              At the end you'll see a summary of which ones succeeded and which
              failed, along with the reason. Successful screenshots are
              automatically selected so you can download just the working ones
              as a ZIP. Check the{' '}
              <Link href='/docs/guides/screenshot/troubleshooting'>
                troubleshooting guide
              </Link>{' '}
              for common failure causes.
            </div>
            <div>
              If you hit the daily rate limit ({KEYLESS_REQUESTS_PER_DAY}{' '}
              requests), the remaining URLs will be skipped. Your limit resets
              the next day.
            </div>
          </>
        )
      },
      {
        question: "What's the quality of the bulk screenshots?",
        answer: (
          <>
            <div>
              Every screenshot is rendered at the highest quality settings using
              a real Chromium browser. We then compress the images to the
              smallest file size possible without visible quality loss. You get
              the same output whether you capture one URL or twenty-five. See
              the{' '}
              <Link href='/docs/guides/screenshot/customizing-output'>
                customizing output guide
              </Link>{' '}
              for format and quality options.
            </div>
          </>
        )
      },
      {
        question: 'Can I automate bulk website screenshots?',
        answer: (
          <>
            <div>
              Absolutely. This tool is built on the{' '}
              <Link href='/docs/api/parameters/screenshot'>
                Microlink screenshot API
              </Link>
              , which provides a simple REST endpoint. Send a URL, get back a
              screenshot — integrate with any language (Node.js, Python, Ruby,
              Go) or plain cURL.
            </div>
            <div>
              For Node.js, use the{' '}
              <Link href='/integrations/sdk'>Microlink SDK</Link>. Loop over
              your URLs, call the API for each, and you have a fully automated
              bulk screenshot pipeline.
            </div>
          </>
        )
      },
      {
        question: 'How does caching work for bulk screenshots?',
        answer: (
          <>
            <div>
              Screenshots are cached on our global CDN ({CDN_EDGES} edge
              locations) by default. Cached responses are served instantly and{' '}
              <b>don't count against your daily limit</b>. Cache lasts for
              24&nbsp;hours. Read the{' '}
              <Link href='/docs/guides/screenshot/caching-and-performance'>
                caching &amp; performance guide
              </Link>{' '}
              for fine-grained control.
            </div>
            <div>
              This is especially useful for bulk captures — if you re-run the
              same batch, cached URLs will resolve immediately. Turn off caching
              only if you need a fresh screenshot of a page that changes
              frequently.
            </div>
          </>
        )
      },
      {
        question: 'Any question or issue?',
        answer: (
          <>
            <span>
              We're always available at:{' '}
              <Link href='mailto:hello@microlink.io'>hello@microlink.io</Link>
            </span>
          </>
        )
      }
    ]}
  />
)

/* ─── Page Head (SEO) ──────────────────────────────────── */

export const Head = () => (
  <Meta
    title='Bulk website screenshot tool — capture up to 25 URLs at once'
    noSuffix
    description='Free bulk website screenshot tool. Paste up to 25 URLs, capture every page at once, and download all screenshots as a ZIP. No login required. Powered by Microlink screenshot API.'
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/website-screenshot/bulk',
        name: 'Microlink Bulk Website Screenshot Tool',
        description:
          'Free bulk website screenshot tool. Paste up to 25 URLs, generate screenshots for every page at once, and download them all as a ZIP file. Built on Microlink screenshot API.',
        url: 'https://microlink.io/tools/website-screenshot/bulk',
        applicationCategory: ['DeveloperApplication', 'DesignApplication'],
        keywords: [
          'bulk website screenshot',
          'bulk website screenshot tool',
          'take screenshot of all pages in a website',
          'batch website screenshot',
          'multiple website screenshots',
          'bulk screen capture',
          'download screenshots zip'
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          description: `Free tier with ${KEYLESS_REQUESTS_PER_DAY} screenshots per day`
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Is this bulk website screenshot tool really free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes! You can take up to ${KEYLESS_REQUESTS_PER_DAY} bulk screenshots per day for free, with no credit card or account required. Free screenshots include every feature — full-page capture, device emulation, ad blocking, and PNG/JPG formats. Automating screenshots in an app or an AI agent? Use the Screenshot API with a developer API key to capture them from your code.`
            }
          },
          {
            '@type': 'Question',
            name: 'How many URLs can I screenshot at once?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: "You can capture up to 25 URLs in a single batch. Paste them one per line or comma-separated. Screenshots are processed sequentially and you can track progress in real time. All successful screenshots are packaged into a ZIP file that downloads automatically. They're also saved to your browser's local storage for 24 hours so you can re-download anytime."
            }
          },
          {
            '@type': 'Question',
            name: 'Can I take a screenshot of all pages in a website?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. To screenshot all pages in a website, paste every URL you want to capture into the text area — one per line. The tool will process them all in order and deliver a ZIP with every screenshot. If you need to automate this (e.g., feed URLs from a sitemap), use the Microlink screenshot API directly. You can parse your sitemap.xml, extract the URLs, and call the API for each one programmatically.'
            }
          },
          {
            '@type': 'Question',
            name: "What's the quality of the bulk screenshots?",
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Every screenshot is rendered at the highest quality settings using a real Chromium browser. We then compress the images to the smallest file size possible without visible quality loss. You get the same output whether you capture one URL or twenty-five.'
            }
          }
        ]
      }
    ]}
  />
)

/* ─── Page Component ───────────────────────────────────── */

const WebsiteScreenshotPage = () => (
  <Layout>
    <Hero />
    <ScreenshotTool />
    <HowItWorksSection />
    <ReasonsToUse
      title='Why use a bulk website screenshot tool?'
      reasons={REASON_TO_USE}
    />
    <UseCases
      title='Who needs bulk website screenshots?'
      caption='From site audits to competitive analysis, bulk screenshot capture saves time across every team.'
      linkPlacement='in-list'
      useCases={USE_CASES}
    />
    <ApiBanner
      title='Screenshot API'
      highlight='for developers'
      imageAlt='Microlink bulk website screenshot API'
    />
    <ApiFeatures
      title='Website Screenshot API'
      highlight='for Automated Captures.'
      pitch="Need to automate bulk website screenshots? No servers to maintain, no headless browsers to manage. Microlink's screenshot API handles the infrastructure so you can focus on building"
      features={FEATURES_LIST}
    />
    <ApiDocsCard
      title='Screenshot API documentation'
      description='Automate bulk website screenshots with a simple REST call. Explore the full API reference with interactive examples, SDKs for every language, and ready-to-use code snippets.'
    />
    <ProductInformation />
  </Layout>
)

export default WebsiteScreenshotPage
