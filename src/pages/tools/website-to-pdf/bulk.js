import {
  borders,
  colors,
  layout,
  theme,
  space,
  SECTION_VERTICAL_SPACING
} from 'theme'
import React, { useState, useCallback, useEffect, useRef } from 'react'
import { FileText, Download, Globe, Settings } from 'lucide-react'
import styled from 'styled-components'
import microlink from 'helpers/microlink'
import { uniqueNames } from 'helpers/zip-files'
import { useZipDownload } from 'components/hook/use-zip-download'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import { useFocusOnMount } from 'components/hook/use-focus-on-mount'
import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import Block from 'components/patterns/Block/Block'
import Caption from 'components/patterns/Caption/Caption'
import ChromeExtensionBanner, {
  PDF_EXTENSION_URL
} from 'components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import Faq from 'components/patterns/Faq/Faq'
import Features from 'components/patterns/Features/Features'
import Layout from 'components/patterns/Layout'
import Tooltip from 'components/patterns/Tooltip/Tooltip'

import { useClipboard } from 'components/hook/use-clipboard'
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
import { trackEvent } from 'helpers/gtag'
import { buildSdkQuery } from 'components/patterns/NerdStats/NerdStats'

import {
  ApiDocsCard,
  PreviewCanvas,
  UseCaseCard,
  PanelRibbonLayout,
  createThumbnail,
  downloadFile
} from 'components/pages/screenshot'
import { SettingsSection } from 'components/pages/screenshot/tool/settings'
import { AdvancedOptions } from 'components/pages/pdf/tool/advanced-options'
import { createHistoryEntry } from 'components/pages/pdf/tool/bulk/history-entry'
import { OptionsGroup } from 'components/pages/pdf/tool/options-group'
import { PdfPreview } from 'components/pages/pdf/tool/bulk/pdf-preview'
import { getRequestOptions } from 'components/pages/pdf/tool/request-options'
import { usePdfBatch } from 'components/pages/pdf/tool/bulk/use-pdf-batch'
import { ExtensionPricing } from 'components/pages/pdf/tool/extension-pricing'
import { PdfHowItWorks } from 'components/pages/pdf/tool/how-it-works'
import { PageSetup } from 'components/pages/pdf/tool/page-setup'
import { PDF_SETTINGS } from 'components/pages/pdf/tool/settings'
import { SettingsCompareSlider } from 'components/pages/pdf/tool/settings-compare-slider'
import { UseCases } from 'components/pages/screenshot/tool/use-cases'
import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const PDF_HISTORY_KEY = 'pdf-history/bulk'

const FEATURES_LIST = [
  {
    title: 'Bulk URL to PDF Processing',
    description:
      'Paste up to 25 URLs and bulk convert them all to PDF in sequence. Real-time progress tracking shows each document as it completes.'
  },
  {
    title: 'One-Click ZIP Download',
    description:
      'All batch PDFs are packaged into a single ZIP file automatically. Select individual documents or bulk download them all at once.'
  },
  {
    title: 'Simple REST API',
    description:
      'Automate bulk PDF generation from a URL list with a single HTTP request per document. No headless browsers to manage.'
  }
]

const HOW_IT_WORKS = [
  {
    icon: Globe,
    title: 'Paste your URL list',
    description: (
      <>
        Add up to <b>25 URLs</b> at once, one per line or comma-separated. Any
        publicly accessible <b>web page</b>, <b>article</b>, or <b>dashboard</b>{' '}
        works.
      </>
    )
  },
  {
    icon: Settings,
    title: 'Choose your settings',
    description: (
      <>
        <span>
          Pick a <b>paper format</b> (A4, Letter, Legal, and more) and{' '}
          <b>orientation</b>. If some images or content appear blank in the
          PDFs, the pages may need more time to finish loading. Enable{' '}
          <b>Wait for full load</b> to give them extra time. Explore{' '}
          <b>Advanced</b> to fine-tune <b>margins</b>, custom <b>width</b> and{' '}
          <b>height</b>, and set a <b>page range</b> to export only the pages
          you need.
        </span>
        <SettingsCompareSlider />
        <span style={{ display: 'block', paddingTop: '12px' }}>
          Use <b>PDF&nbsp;Appearance</b> to switch between <b>Screen View</b> (a
          pixel-perfect match of the webpage with all colors, backgrounds, and
          layout preserved) or <b>Print Version</b>, which applies the page's
          print stylesheet, removing navigation and non-essential elements for a
          cleaner, ink-friendly document.
        </span>
        <span style={{ display: 'block', paddingTop: space[2] }}>
          Adjust <b>Zoom scale</b> to control content size: values below 1
          shrink the page to fit more per sheet, while values above 1 enlarge
          text and images for easier reading.
        </span>
      </>
    )
  },
  {
    icon: FileText,
    title: 'Bulk convert to PDF',
    description: (
      <>
        Click <b>Generate PDFs</b> and watch every URL converted one by one with{' '}
        <b>real-time progress</b>. Failed URLs are skipped automatically so the
        batch keeps going.
      </>
    )
  },
  {
    icon: Download,
    title: 'Download all as ZIP',
    description: (
      <>
        <b>Bulk download</b> all your PDFs as a single <b>ZIP file</b>, or
        select individual documents. Every batch is saved in your{' '}
        <b>local history</b> for 24&nbsp;hours.
      </>
    )
  }
]

const REASON_TO_USE = [
  {
    title: 'Bulk convert multiple URLs to PDF',
    description: (
      <>
        Paste up to 25 URLs and <b>bulk convert them to PDF</b> in one go. No
        need to process them one by one. Save hours of repetitive manual work.
        Need a single URL instead? Use the{' '}
        <Link href='/tools/website-to-pdf'>webpage to PDF tool</Link>.
      </>
    )
  },
  {
    title: 'Bulk download PDFs as a ZIP',
    description: (
      <>
        All your <b>batch PDFs</b> are packaged into a single ZIP file and{' '}
        <b>bulk downloaded</b> automatically. Configure{' '}
        <Link href='/docs/guides/pdf/page-size-and-layout'>
          paper format and layout
        </Link>
        , ready to share, archive, or use in any workflow.
      </>
    )
  },
  {
    title: 'Free online, no login required',
    description: (
      <>
        <b>Batch convert URLs to PDF</b> for free, up to{' '}
        {KEYLESS_REQUESTS_PER_DAY} per day. No account needed, no credit card,
        no watermarks on your documents.
      </>
    )
  },
  {
    title: 'Configurable paper format',
    description: (
      <>
        Choose from standard paper sizes (A4, Letter, Legal, Tabloid) or set
        custom dimensions. Control orientation, margins, and scaling for every
        PDF in the <b>batch</b>.
      </>
    )
  },
  {
    title: 'Clean, ad-free documents',
    description: (
      <>
        Automatically remove ads and cookie popups before generating PDFs. Get
        clean, professional documents from every URL in your list. Learn more in
        the{' '}
        <Link href='/docs/guides/pdf/page-preparation'>
          page preparation guide
        </Link>
        .
      </>
    )
  },
  {
    title: 'Smart caching',
    description: (
      <>
        PDFs are cached on our global CDN by default. Cached responses are
        served instantly and <b>don't count against your limit</b>. Re-run the
        same <b>URL list</b> and cached entries resolve immediately. Read the{' '}
        <Link href='/docs/guides/pdf/caching-and-performance'>
          caching guide
        </Link>
        .
      </>
    )
  }
]

const buildPdfFilename = sourceUrl => {
  try {
    const parsed = new URL(sourceUrl)
    return (parsed.hostname + parsed.pathname)
      .replace(/\/+$/g, '')
      .replace(/[^a-zA-Z0-9.-]/g, '-')
      .replace(/-+/g, '-')
  } catch {
    return 'document'
  }
}

const formatDuration = (ms, { forceSeconds = false } = {}) => {
  if (ms == null) return null
  const totalSeconds = ms / 1000
  if (!forceSeconds && totalSeconds >= 60) {
    const mins = Math.floor(totalSeconds / 60)
    const secs = Math.round(totalSeconds % 60)
    return `${mins}m ${secs}s`
  }
  if (totalSeconds < 1) return `${Math.round(ms)} milliseconds`
  return `${totalSeconds.toFixed(3)} seconds`
}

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
      successColor={colors.green6}
      failureColor={colors.red7}
      formatDuration={formatDuration}
    />
  )
}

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
  const [showFormatOptions, setShowFormatOptions] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const handleSubmit = useCallback(() => {
    const { normalized, error } = validateUrls(detectedUrls)
    if (error) {
      setUrlError(error)
      return
    }

    setUrlError('')
    trackEvent('pdf bulk generate', { count: normalized.length })
    onSubmit(normalized)
  }, [detectedUrls, onSubmit, setUrlError])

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
        id='pdf-urls'
        errorId='pdf-url-error'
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
        {/* ── Format Options (collapsible) ──── */}
        <OptionsGroup
          title='Format Options'
          contentId='pdf-format-options'
          isExpanded={showFormatOptions}
          onToggle={() => setShowFormatOptions(prev => !prev)}
        >
          <Box id='pdf-format-options' css={theme({ pt: 1 })}>
            <PageSetup options={options} setOptions={setOptions} />
          </Box>
        </OptionsGroup>

        {/* ── Preferences ────────────────────── */}
        <SettingsSection
          title='Preferences'
          settings={PDF_SETTINGS}
          options={options}
          setOptions={setOptions}
        />

        {/* ── Advanced (collapsible) ─────────── */}
        <OptionsGroup
          title='Advanced'
          contentId='pdf-batch-advanced-options'
          isExpanded={showAdvanced}
          onToggle={() => setShowAdvanced(prev => !prev)}
        >
          <AdvancedOptions
            id='pdf-batch-advanced-options'
            options={options}
            setOptions={setOptions}
          />
        </OptionsGroup>
      </PanelRibbonLayout>

      <GenerateBar
        handleSubmit={handleSubmit}
        isLoading={isLoading}
        loadingLabel={
          <>
            Generating {bulkProgress.current} of {bulkProgress.total}…
          </>
        }
      >
        {detectedUrls.length > 1
          ? `Generate ${Math.min(detectedUrls.length, MAX_URLS)} PDFs`
          : 'Generate PDF'}
      </GenerateBar>
    </Box>
  )
}

const CONFIRMING_STYLE = {
  color: colors.red8,
  borderColor: colors.red8,
  background: colors.red0
}

const PdfHistoryEntry = styled(HistoryEntry)`
  ${({ disabled }) =>
    disabled && theme({ opacity: 0.5, cursor: 'not-allowed' })}
`

const PdfHistory = ({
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
      title='Recent PDFs'
      listLabel='PDF history'
      entriesCount={entries.length}
      zipError={zipError}
      scrollRef={scrollRef}
      toolbar={
        <HistoryToolbar
          itemsName='PDFs'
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
        <PdfHistoryEntry
          key={entry.id}
          entry={entry}
          itemName='PDF'
          previewName='Preview'
          thumbnail={entry.thumbnail || entry.screenshot?.url}
          isActive={entry.id === activeId}
          isSelected={selectedIds.includes(entry.id)}
          disabled={disabled}
          onSelect={onSelect}
          onDelete={onDelete}
          onToggleSelect={onToggleSelect}
        >
          {entry.settings.format}
          {entry.settings.landscape ? ' · Landscape' : ''}
        </PdfHistoryEntry>
      ))}
    </HistoryPanel>
  )
}

const SUCCESS_BACKGROUND = `linear-gradient(225deg, ${colors.green6}22 0%, ${colors.green8}22 100%)`
const FAILURE_BACKGROUND = `linear-gradient(225deg, ${colors.yellow7}22 0%, ${colors.yellow9}22 100%)`

const formatTotalTime = ms => ms != null && `Total time: ${formatDuration(ms)}`

const FailureSummary = ({
  bulkResults,
  bulkTotalMs,
  bulkTotalBytes,
  successCount,
  failedResults,
  hasRateLimit,
  onDownloadZip,
  isZipping,
  zipError
}) => {
  const allRateLimited =
    hasRateLimit &&
    failedResults.every(r => isRateLimited(r.error?.code)) &&
    successCount === 0

  return (
    <>
      {!allRateLimited && (
        <FailureHeading
          iconColor={colors.yellow7}
          iconBackground={FAILURE_BACKGROUND}
        >
          {successCount} of {bulkResults.length} PDFs ready
        </FailureHeading>
      )}
      <PartialDownload
        successCount={successCount}
        fileLabel={successCount === 1 ? 'PDF' : 'PDFs'}
        onDownloadZip={onDownloadZip}
        isZipping={isZipping}
        zipError={zipError}
      />
      {!allRateLimited && (
        <FailedRequests>
          {failedResults.map((r, i) => (
            <FailedRequest
              key={`${r.url}-${i}`}
              r={r}
              isLast={i === failedResults.length - 1}
              iconColor={colors.red7}
              iconMarginTop={space[1]}
            />
          ))}
        </FailedRequests>
      )}
      <BatchUpgradePrompt
        upgradeError={upgradeErrorFor(failedResults)}
        source='website-to-pdf-bulk'
      />
      {!allRateLimited && (
        <BatchTotals
          textColor='black50'
          totals={[
            formatFileSize(bulkTotalBytes),
            formatTotalTime(bulkTotalMs)
          ]}
        />
      )}
    </>
  )
}

const BulkPreview = ({
  bulkState,
  bulkProgress,
  bulkResults,
  bulkTotalMs,
  bulkTotalBytes,
  onDownloadZip,
  isZipping,
  zipError,
  onReset,
  previewPdf
}) => {
  const forcedError = useForcedError(null)
  const [ClipboardComponent, toClipboard] = useClipboard()
  const [copied, setCopied] = useState(false)
  const [downloaded, setDownloaded] = useState(false)

  const successCount = bulkResults.filter(r => r.success).length
  const failedResults = bulkResults.filter(r => !r.success)
  const hasRateLimit = failedResults.some(r => isRateLimited(r.error?.code))

  const handleDownload = e => {
    e.preventDefault()
    downloadFile(
      previewPdf.url,
      `${buildPdfFilename(previewPdf.sourceUrl)}.pdf`
    )
    setDownloaded(true)
    setTimeout(() => setDownloaded(false), 1500)
  }

  const handleCopy = () => {
    toClipboard({
      copy: previewPdf.url,
      text: Tooltip.TEXT.COPIED('URL')
    })
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (previewPdf) {
    return (
      <PreviewCanvas>
        <PdfPreview
          previewPdf={previewPdf}
          copied={copied}
          downloaded={downloaded}
          handleCopy={handleCopy}
          handleDownload={handleDownload}
          ClipboardComponent={ClipboardComponent}
        />
      </PreviewCanvas>
    )
  }

  if (bulkState === 'idle') {
    return (
      <PreviewCanvas>
        <IdlePreview
          forcedError={forcedError}
          source='website-to-pdf-bulk'
          icon={FileText}
          subtext={`Up to ${MAX_URLS} PDFs at once`}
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
              Generating PDF {bulkProgress.current} of {bulkProgress.total}…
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
        overflowY='auto'
        hasRateLimit={hasRateLimit}
        onReset={onReset}
        resetLabel='Start a new batch of PDFs'
        resetText='Generate more PDFs'
      >
        {failedResults.length === 0
          ? (
            <SuccessSummary
              iconColor={colors.green6}
              iconBackground={SUCCESS_BACKGROUND}
              title={
              bulkResults.length === 1
                ? 'PDF ready!'
                : `All ${bulkResults.length} PDFs ready!`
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
              hasRateLimit={hasRateLimit}
              onDownloadZip={onDownloadZip}
              isZipping={isZipping}
              zipError={zipError}
            />
            )}
      </DonePreview>
    </PreviewCanvas>
  )
}

const INITIAL_OPTIONS = {
  urlsText: '',
  format: 'A4',
  landscape: false,
  mediaType: 'screen',
  scale: '0.6',
  margin: '10px',
  width: '',
  height: '',
  pageFrom: '',
  pageTo: '',
  adblock: true,
  cache: true,
  waitForLoad: false
}

const PdfBatchTool = () => {
  const [options, setOptions] = useState(INITIAL_OPTIONS)

  const {
    bulkState,
    bulkProgress,
    setBulkProgress,
    bulkResults,
    setBulkResults,
    bulkTotalMs,
    bulkTotalBytes,
    startBatch,
    resetBatch,
    finishBatch
  } = usePdfBatch()

  const [history, setHistory] = useLocalStorage(PDF_HISTORY_KEY, [])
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
  const { isZipping, zipError, downloadZip, clearZipStatus } =
    useZipDownload('microlink-pdfs.zip')
  const [previewPdf, setPreviewPdf] = useState(null)

  useEffect(() => {
    setHistory(dropExpiredEntries)
    setHistoryReady(true)
  }, [setHistory])

  const downloadZipFromEntries = useCallback(
    selected => {
      const names = uniqueNames(
        selected.map(entry => buildPdfFilename(entry.settings.url))
      )
      return downloadZip(
        selected.map((entry, index) => ({
          url: entry.pdf?.url,
          filename: `${names[index]}.pdf`
        }))
      )
    },
    [downloadZip]
  )

  const handleBulkSubmit = useCallback(
    async urls => {
      setPreviewPdf(null)
      startBatch(urls.length)
      clearZipStatus()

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

          if (response?.data?.pdf) {
            const { size_pretty: sizePretty, size: sizeBytes } =
              response.data.pdf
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
            const thumbnail = response.data.screenshot
              ? await createThumbnail(response.data.screenshot.url, 80, 0.8)
              : null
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
              error: { message: 'No PDF returned' }
            })
            setBulkResults([...results])
          }
        } catch (err) {
          const duration = Date.now() - reqStart
          const apiErr = normalizeApiError.fromMql(
            err,
            'Failed to generate PDF'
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
            pdf: r.data.pdf,
            settings: { url: r.url },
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
      clearZipStatus
    ]
  )

  const handleHistorySelect = useCallback(
    entry => {
      setActiveHistoryId(entry.id)
      if (entry.settings) {
        setOptions(prev => ({
          ...prev,
          format: entry.settings.format || 'A4',
          landscape: entry.settings.landscape || false,
          mediaType: entry.settings.mediaType || 'screen',
          scale: entry.settings.scale || '0.6',
          margin: entry.settings.margin || '10px',
          width: entry.settings.width || '',
          height: entry.settings.height || '',
          pageFrom: entry.settings.pageFrom || '',
          pageTo: entry.settings.pageTo || '',
          adblock:
            entry.settings.adblock !== undefined
              ? entry.settings.adblock
              : true,
          cache:
            entry.settings.cache !== undefined ? entry.settings.cache : true,
          waitForLoad: entry.settings.waitForLoad || false
        }))
      }
      if (entry.pdf?.url) {
        setPreviewPdf({
          url: entry.pdf.url,
          sourceUrl: entry.settings?.url || ''
        })
      }
    },
    [setActiveHistoryId]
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
    setPreviewPdf(null)
    resetBatch()
    clearZipStatus()
  }, [resetBatch, clearZipStatus])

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
          previewPdf={previewPdf}
        />
      }
    >
      {historyReady && (
        <PdfHistory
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
        maxWidth: [layout.large, layout.large, '100%', '100%']
      })}
    >
      Bulk convert multiple URLs to PDF
    </Heading>
    <Caption
      forwardedAs='h2'
      css={theme({
        pt: [2, 2, 3, 3],
        px: 3,
        maxWidth: '100%'
      })}
    >
      Paste up to 25 URLs to batch convert them to PDF, and download every file
      in one ZIP.
    </Caption>
  </Flex>
)

const HowItWorks = () => (
  <PdfHowItWorks
    title='How to bulk download PDFs from a URL list'
    steps={HOW_IT_WORKS}
  >
    <ChromeExtensionBanner
      title='Need bigger batches? The Chrome extension handles 100 URLs'
      description={
        <>
          The <b>Microlink Website to PDF</b> extension brings this bulk
          converter into Chrome&apos;s side panel: same paper formats,
          orientation, and margins, powered by the same{' '}
          <Link href='/pdf'>PDF API</Link>, with a 4× bigger batch size and
          every PDF bundled in a single ZIP.
        </>
      }
      highlights={[
        'Up to 100 URLs per batch',
        'Automatic ZIP download',
        '24-hour PDF history',
        'No account needed'
      ]}
    />
  </PdfHowItWorks>
)

const Explanation = () => (
  <Container
    as='section'
    id='why-choose'
    css={theme({
      alignItems: 'center',
      py: SECTION_VERTICAL_SPACING,
      bg: 'pinky'
    })}
  >
    <Subhead variant='gradient'>Why bulk convert URLs to PDF?</Subhead>
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', '1fr 1fr', '1fr 1fr 1fr'],
        gap: 3,
        pt: [4, 4, 5, 5],
        maxWidth: [layout.normal, layout.normal, layout.large, layout.large]
      })}
    >
      {REASON_TO_USE.map(({ title, description }) => (
        <UseCaseCard key={title}>
          <Caps as='h3' css={theme({ fontWeight: 'bold', pb: 2, fontSize: 1 })}>
            {title}
          </Caps>
          <Text css={theme({ fontSize: 1, color: 'black60', lineHeight: 2 })}>
            {description}
          </Text>
        </UseCaseCard>
      ))}
    </Box>
    <Caption
      css={theme({
        pt: [4, 4, 5, 5],
        px: [1, 1, 3, 3],
        maxWidth: layout.large
      })}
    >
      <Text css={theme({ fontSize: 3, color: 'black' })}>
        How can a bulk URL to PDF tool be free?
      </Text>
      <Text
        css={theme({ fontSize: 2, color: 'black80', lineHeight: 2, mt: 2 })}
      >
        This <b>batch PDF converter</b> is built on{' '}
        <Link href='/pdf'>Microlink's PDF API</Link>, the same infrastructure
        that processes millions of requests per week for paying customers. You
        get the same speed, quality, and reliability at no cost for bulk
        downloads.
      </Text>
    </Caption>
  </Container>
)

const Banner = () => (
  <Block
    forwardedAs='section'
    id='pricing'
    flexDirection='column'
    css={theme({
      px: 4,
      maxHeight: '800px',
      py: SECTION_VERTICAL_SPACING,
      width: '100%',
      overflow: 'hidden',
      backgroundImage: `radial-gradient(
        circle at center right,
        #850ba7 0%,
        #850ba7 48%,
        #a31b91 48%,
        #a31b91 52%,
        #c12a78 52%,
        #c12a78 65%,
        #df3a61 65%,
        #df3a61 79%,
        #fd494a 79%,
        #fd494a 100%
      )`,
      borderTop: `${borders[1]} ${colors.white20}`,
      borderBottom: `${borders[1]} ${colors.white20}`
    })}
    blockOne={
      <Flex
        css={{
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <Subhead css={theme({ color: 'white' })}>
          PDF API{' '}
          <span css={theme({ display: 'block', color: 'white60' })}>
            for developers
          </span>
        </Subhead>
      </Flex>
    }
    blockTwo={
      <Flex
        css={theme({
          pt: [4, 4, 5, 5],
          justifyContent: 'center',
          alignItems: 'flex-start',
          maxHeight: ['200px', '300px', '400px', '650px'],
          overflow: 'hidden',
          fontVariantNumeric: 'tabular-nums'
        })}
      >
        <img
          css={theme({
            width: ['300px', '500px', '700px', '900px']
          })}
          src='/images/screenshot-tool-landing.png'
          alt='Code snippet demonstrating how to bulk convert URLs to PDF using the Microlink Node.js API'
        />
      </Flex>
    }
  />
)

const USE_CASES = [
  {
    title: 'For archivists & researchers',
    items: [
      'Bulk download PDFs from a URL list for offline archival',
      'Batch convert entire websites to searchable PDF collections',
      'Preserve web content before it changes or disappears',
      'Generate citation-ready document snapshots at scale'
    ],
    link: {
      href: '/docs/guides/pdf/page-preparation',
      alt: 'PDF page preparation guide',
      text: 'Page preparation guide'
    }
  },
  {
    title: 'For legal & compliance',
    items: [
      'Bulk convert multiple URLs to PDF for evidence records',
      'Batch archive terms of service and policy changes across sites',
      'Generate compliance documentation from a URL list',
      'Produce timestamped website-to-PDF snapshots in bulk'
    ],
    link: {
      href: '/docs/guides/pdf/embedding',
      alt: 'PDF embedding and delivery',
      text: 'Embedding guide'
    }
  },
  {
    title: 'For developers',
    items: [
      'Automate batch URL to PDF generation via REST API',
      'Bulk convert multiple dashboards and reports to PDF',
      'Build batch PDF export pipelines for web applications',
      'Generate documentation PDFs from live sites at scale'
    ],
    link: {
      href: '/pdf',
      alt: 'Bulk PDF API reference',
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
        question: 'Is this bulk URL to PDF tool really free?',
        answer: (
          <>
            <div>
              Yes! You can{' '}
              <b>
                bulk convert up to {KEYLESS_REQUESTS_PER_DAY}&nbsp;URLs to PDF
              </b>{' '}
              per day for free, with no credit card or account required. Free
              PDFs include every feature: paper format, margins, scaling, page
              ranges, and landscape mode.
            </div>
            <div>
              Automating <b>batch URL to PDF</b> in an app or an AI agent? Use
              the <Link href='/pdf'>PDF API</Link> with a developer API key to
              generate them from your code.
            </div>
          </>
        )
      },
      {
        question: 'Can I bulk convert URLs to PDF from a Chrome extension?',
        answer: (
          <>
            <div>
              Yes. The{' '}
              <Link rel='nofollow' href={PDF_EXTENSION_URL}>
                Microlink Website to PDF
              </Link>{' '}
              Chrome extension runs this bulk converter from your browser&apos;s
              side panel and raises the batch size to <b>100 URLs</b>, with the
              same PDF options and automatic ZIP download.
            </div>
            <ExtensionPricing />
          </>
        )
      },
      {
        question: 'How do I bulk download PDFs from a URL list online?',
        answer: (
          <>
            <div>
              Paste your <b>URL list</b> (up to 25 links, one per line or
              comma-separated), choose your settings, and click{' '}
              <b>Generate PDFs</b>. The tool <b>batch converts</b> every page
              and packages all documents into a ZIP file that downloads
              automatically.
            </div>
            <div>
              All results are saved to your browser's local storage for
              24&nbsp;hours so you can re-download anytime. For a single URL,
              use the{' '}
              <Link href='/tools/website-to-pdf'>webpage to PDF converter</Link>
              .
            </div>
          </>
        )
      },
      {
        question: 'Can I set a page range when batch converting URLs to PDF?',
        answer: (
          <>
            <div>
              Yes. Under <b>Advanced</b> settings, set a <b>first page</b> and{' '}
              <b>last page</b> to export only the pages you need from each URL.
              Leave the fields empty to include all pages. The same page range
              applies to every URL in the batch. Read the{' '}
              <Link href='/docs/api/parameters/pdf/pageRanges'>
                pageRanges reference
              </Link>{' '}
              for more details.
            </div>
          </>
        )
      },
      {
        question: 'What happens if some PDFs fail during bulk conversion?',
        answer: (
          <>
            <div>
              If a URL fails, the tool continues processing the remaining
              entries in your list. At the end you'll see a summary of which
              succeeded and which failed, along with the reason. Successful PDFs
              are automatically selected so you can <b>bulk download</b> just
              the working ones as a ZIP. Check the{' '}
              <Link href='/docs/guides/pdf/troubleshooting'>
                troubleshooting guide
              </Link>{' '}
              for common failure causes.
            </div>
          </>
        )
      },
      {
        question: 'Can I automate batch URL to PDF conversion with an API?',
        answer: (
          <>
            <div>
              Absolutely. This tool is built on the{' '}
              <Link href='/pdf'>Microlink PDF API</Link>, which provides a
              simple REST endpoint. Send a URL, get back a PDF. Integrate with
              any language (Node.js, Python, Ruby, Go) or plain cURL.
            </div>
            <div>
              For Node.js, use the{' '}
              <Link href='/integrations/sdk'>Microlink SDK</Link>. Loop over
              your URL list, call the API for each, and you have a fully
              automated <b>batch PDF pipeline</b>.
            </div>
          </>
        )
      },
      {
        question: 'How does caching work for bulk downloads?',
        answer: (
          <>
            <div>
              PDFs are cached on our global CDN ({CDN_EDGES} edge locations) by
              default. Cached responses are served instantly and{' '}
              <b>don't count against your daily limit</b>. Cache lasts for
              24&nbsp;hours. Re-run the same URL list and cached entries resolve
              immediately. Read the{' '}
              <Link href='/docs/guides/pdf/caching-and-performance'>
                caching &amp; performance guide
              </Link>{' '}
              for fine-grained control.
            </div>
          </>
        )
      },
      {
        question:
          'What is the difference between the single and bulk PDF tool?',
        answer: (
          <>
            <div>
              The <Link href='/tools/website-to-pdf'>single tool</Link> converts
              one webpage at a time and lets you preview the PDF inline. This{' '}
              <b>bulk tool</b> accepts up to 25&nbsp;URLs, converts them all
              sequentially, and packages everything into a ZIP download.
            </div>
            <div>
              Both tools share the same settings (paper format, orientation,
              margins, scale, page ranges, and PDF&nbsp;appearance) and are
              powered by the same <Link href='/pdf'>Microlink PDF API</Link>.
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

export const Head = () => (
  <Meta
    title='Bulk Download PDF from URL List: Batch Webpage Converter'
    noSuffix
    description={`Free online tool to bulk convert URLs to PDF: ${KEYLESS_REQUESTS_PER_DAY} a day with no login, batches of up to 25 pages on a paid plan, all in a single ZIP file.`}
    schemaType='SoftwareApplication'
    structured={[
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        '@id': 'https://microlink.io/tools/website-to-pdf/bulk',
        name: 'Microlink Bulk URL to PDF Converter',
        description: `Free bulk URL to PDF converter: ${KEYLESS_REQUESTS_PER_DAY} a day with no login, batches of up to 25 URLs on a paid plan, all downloaded as one ZIP file.`,
        url: 'https://microlink.io/tools/website-to-pdf/bulk',
        applicationCategory: ['DeveloperApplication', 'UtilitiesApplication'],
        operatingSystem: 'WebApplication',
        provider: {
          '@type': 'Organization',
          '@id': 'https://microlink.io/#organization',
          name: 'Microlink',
          url: 'https://microlink.io'
        },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'EUR',
          description: `Free tier with ${KEYLESS_REQUESTS_PER_DAY} bulk PDF conversions per day`
        }
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Is this bulk URL to PDF tool really free?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes! You can bulk convert up to ${KEYLESS_REQUESTS_PER_DAY} URLs to PDF per day for free, with no credit card or account required. Free PDFs include every feature: paper format, margins, scaling, page ranges, and landscape mode.`
            }
          },
          {
            '@type': 'Question',
            name: 'How do I bulk download PDFs from a URL list online?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Paste your URL list (up to 25 links, one per line or comma-separated), choose your settings, and click Generate PDFs. The tool batch converts every page and packages all documents into a ZIP file that downloads automatically.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I set a page range when batch converting URLs to PDF?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Under Advanced settings, set a first page and last page to export only the pages you need from each URL. Leave the fields empty to include all pages.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I automate batch URL to PDF conversion with an API?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Absolutely. This tool is built on the Microlink PDF API, which provides a simple REST endpoint. Send a URL, get back a PDF. Integrate with any language (Node.js, Python, Ruby, Go) or plain cURL.'
            }
          },
          {
            '@type': 'Question',
            name: 'What is the difference between the single and bulk PDF tool?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'The single tool converts one webpage at a time with inline preview. This bulk tool accepts up to 25 URLs, converts them all sequentially, and packages everything into a ZIP download. Both share the same settings and are powered by the Microlink PDF API.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I bulk convert URLs to PDF from a Chrome extension?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes. The Microlink Website to PDF Chrome extension runs this bulk converter from Chrome’s side panel and raises the batch size to 100 URLs, with the same PDF options and automatic ZIP download. It is free to install with ${KEYLESS_REQUESTS_PER_DAY} conversions per day, and a Microlink PDF API subscription unlocks up to 46,000 conversions per month.`
            }
          }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: 'How to bulk download PDFs from a URL list online',
        step: [
          {
            '@type': 'HowToStep',
            name: 'Paste your URL list',
            text: 'Add up to 25 URLs at once, one per line or comma-separated. Any publicly accessible web page works.',
            url: 'https://microlink.io/tools/website-to-pdf/bulk'
          },
          {
            '@type': 'HowToStep',
            name: 'Choose your settings',
            text: 'Pick a paper format (A4, Letter, Legal), orientation, PDF appearance, and optionally set advanced options like scale, margins, or page ranges.',
            url: 'https://microlink.io/tools/website-to-pdf/bulk'
          },
          {
            '@type': 'HowToStep',
            name: 'Bulk convert and download',
            text: 'Click Generate PDFs to trigger the API. Watch every URL convert one by one, then download all PDFs packaged as a single ZIP file.',
            url: 'https://microlink.io/tools/website-to-pdf/bulk'
          }
        ]
      }
    ]}
  />
)

const WebsiteToPdfBatchPage = () => (
  <Layout>
    <Hero />
    <PdfBatchTool />
    <HowItWorks />
    <Explanation />
    <UseCases
      title='Who needs to bulk convert URLs to PDF?'
      caption='From web archiving to automated document generation, bulk PDF download from a URL list saves hours across every team.'
      captionMaxWidth={layout.large}
      linkPlacement='in-list'
      useCases={USE_CASES}
    />
    <Banner />
    <Features
      css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
      title={
        <Subhead css={{ width: '100%', textAlign: 'left' }}>
          Bulk URL to PDF API{' '}
          <span
            css={theme({
              display: 'block',
              color: 'red6',
              width: '100%',
              textAlign: 'left'
            })}
          >
            Batch Convert URLs at Scale.
          </span>
        </Subhead>
      }
      caption={
        <>
          Need to automate <b>batch URL to PDF</b> conversion? No servers to
          maintain, no headless browsers to manage. Microlink's{' '}
          <Link href='/pdf'>PDF API</Link> handles the infrastructure so you can
          bulk convert hundreds of URLs programmatically.
        </>
      }
      features={FEATURES_LIST}
    />
    <ApiDocsCard
      icon={FileText}
      title='Bulk URL to PDF API documentation'
      description='Automate batch URL to PDF conversion with a single REST call. Explore the full API reference with interactive examples and ready-to-use code snippets for bulk processing in several languages.'
      guideHref='/docs/guides/pdf'
    />
    <ProductInformation />
  </Layout>
)

export default WebsiteToPdfBatchPage
