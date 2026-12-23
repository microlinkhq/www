import { theme } from 'theme'
import {
  Archive,
  Clock,
  Key,
  Layers,
  Shield,
  SlidersVertical
} from 'lucide-react'
import React from 'react'

import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Text from 'components/elements/Text'

import {
  PdfStepDownloadMini,
  PdfStepOptionsMini,
  PdfStepUrlsMini
} from 'components/patterns/ExtensionStory/mockups'
import { ExtensionFeatures } from 'components/patterns/ExtensionStory/ExtensionFeatures'
import { ExtensionHero } from 'components/patterns/ExtensionStory/ExtensionHero'
import { ExtensionLanding } from 'components/patterns/ExtensionStory/ExtensionLanding'
import { ExtensionOverview } from 'components/patterns/ExtensionStory/ExtensionOverview'
import { ExtensionPricing } from 'components/patterns/ExtensionStory/ExtensionPricing'
import { ExtensionSteps } from 'components/patterns/ExtensionStory/ExtensionSteps'
import { getExtension } from 'components/patterns/ExtensionStory/extensions'
import { extensionStructured } from 'components/patterns/ExtensionStory/structured'

import { KEYLESS_REQUESTS_PER_DAY } from 'helpers/free-tier'

const EXTENSION = getExtension('chrome/website-pdf')

const FEATURES = [
  {
    icon: Layers,
    title: 'Bulk by design',
    body: 'Paste up to 100 unique URLs, one per line. The extension deduplicates the list and converts every page in sequence with live progress.'
  },
  {
    icon: Archive,
    title: 'One ZIP, all your PDFs',
    body: 'When the run completes, all documents are packaged into a single ZIP archive that downloads automatically. No clicking through files.'
  },
  {
    icon: SlidersVertical,
    title: 'Full PDF control',
    body: 'Paper format from A0 to A6 plus Letter, Legal, Tabloid, and Ledger. Portrait or landscape, print or screen appearance, and advanced scale, margin, and page-range options.'
  },
  {
    icon: Clock,
    title: '24-hour history',
    body: 'Your last 100 PDFs stay available for 24 hours. Open any of them in a new tab, re-download, delete, or select a few and export them together as a ZIP.'
  },
  {
    icon: Key,
    title: 'Free tier, pro ready',
    body: `Works without an account: ${KEYLESS_REQUESTS_PER_DAY} conversions per day on the house. Add your Microlink API key and the extension switches to the pro endpoint with your plan limits.`
  },
  {
    icon: Shield,
    title: 'Privacy-first permissions',
    body: 'The extension never reads your tabs or browsing history. You paste the URLs by hand. It only talks to microlink.io endpoints, nothing else.'
  }
]

const STEPS = [
  {
    kicker: 'Paste your URLs',
    title: 'Open the side panel and drop in your list.',
    body: 'Click the extension icon and Chrome opens the side panel next to whatever you are reading. Paste up to 100 links, one per line: articles, invoices, documentation, any public page.',
    visual: <PdfStepUrlsMini />
  },
  {
    kicker: 'Pick your options',
    title: 'Same knobs as the Microlink PDF API.',
    body: 'Choose paper format, orientation, and appearance (print version or screen view). Open Advanced for scale (0.1–2.0), custom margins in any CSS unit, and page ranges like 1-5,8. Every option maps one-to-one to a documented API parameter.',
    visual: <PdfStepOptionsMini />
  },
  {
    kicker: 'Download the ZIP',
    title: 'Watch the counter, get the archive.',
    body: 'The extension converts each URL and shows a live “Completed X of Y” counter with a Stop button. When the batch is done, the ZIP with every PDF downloads automatically, and the run is saved to your 24-hour history.',
    visual: <PdfStepDownloadMini />
  }
]

const WebsitePdfExtensionPage = () => (
  <ExtensionLanding
    extension={EXTENSION}
    callToAction={{
      headlinePrefix: 'Ready to convert',
      headlineAccent: '100 pages at once',
      body: 'The extension runs on the Microlink PDF API, the same endpoint you can call from your own code to convert any URL into a pixel-perfect document.'
    }}
  >
    <ExtensionHero
      extension={EXTENSION}
      headline='Convert websites to PDF,'
      headlineAccent='100 at a time'
      tryHref='/tools/website-to-pdf'
    >
      <b>Microlink: Website to PDF</b> lives in Chrome&apos;s side panel. Paste
      up to 100 links, pick your paper format and margins, and every page
      becomes a PDF, bundled into a single ZIP that downloads automatically.
      Powered by the <Link href='/pdf'>Microlink PDF API</Link>.
    </ExtensionHero>
    <ExtensionOverview
      extension={EXTENSION}
      title='From a list of links to a ZIP of PDFs'
    >
      <Text as='p' css={theme({ pb: 4 })}>
        Archiving articles, saving invoices, snapshotting competitor pages:
        converting web pages to PDF one by one is slow, and browser print
        dialogs mangle layouts. This extension takes a plain list of URLs (one
        per line), converts each page through the Microlink API with ads blocked
        automatically, and tracks progress live with a running &ldquo;Completed
        X of Y&rdquo; counter and a Stop button.
      </Text>
      <Text as='p'>
        When the batch finishes, every document is bundled into one ZIP archive
        that downloads on its own. Each PDF is generated by a real headless
        browser in the cloud. Your machine does none of the rendering work.
      </Text>
    </ExtensionOverview>
    <ExtensionSteps
      extension={EXTENSION}
      title='Three steps, zero configuration'
      steps={STEPS}
    />
    <ExtensionFeatures
      extension={EXTENSION}
      title='Everything the online tool does, without the tab'
      features={FEATURES}
    />
    <ExtensionPricing
      extension={EXTENSION}
      infrastructure='It runs on the same infrastructure that converts millions of web pages to PDF every week for paying customers.'
    />
  </ExtensionLanding>
)

export const Head = () => (
  <Meta
    title='Website to PDF Chrome Extension: Bulk Convert 100 URLs'
    noSuffix
    description='Convert websites to PDF in bulk from Chrome’s side panel. Paste up to 100 links, pick paper format and margins, and download every PDF as one ZIP. Free.'
    schemaType='SoftwareApplication'
    structured={[
      extensionStructured({
        extension: EXTENSION,
        description:
          'Chrome extension that converts websites to PDF in bulk: paste up to 100 links and download them all as a ZIP, powered by Microlink.'
      })
    ]}
  />
)

export default WebsitePdfExtensionPage
