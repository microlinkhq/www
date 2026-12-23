import { Camera, FileText, Share2 } from 'lucide-react'
import { Chrome } from 'components/icons/Chrome'

import {
  PdfExtensionMockup,
  ScreenshotExtensionMockup,
  SharingDebuggerExtensionMockup
} from './mockups'
import {
  PDF_EXTENSION,
  SCREENSHOT_EXTENSION,
  SHARING_DEBUGGER_EXTENSION
} from './store-listings'

// Violet ties the extension pages to the install-button gradient
// used by ChromeExtensionBanner (#ec4899 → #8b5cf6).
export const ACCENT = {
  text: 'violet7',
  bgSoft: 'violet0',
  bgEdge: 'violet1',
  highlight: 'violet5'
}

// Platform groups rendered on /extensions. Add a new entry here when the
// n8n / Zapier integrations ship and their extensions get a `platform` match.
export const PLATFORMS = [
  {
    id: 'chrome',
    icon: Chrome,
    label: 'Chrome extensions',
    description:
      'Native side-panel extensions that bring the Microlink API into your browser. No tabs, no context switching.'
  }
]

export const EXTENSIONS = [
  {
    ...SCREENSHOT_EXTENSION,
    slug: 'chrome/website-screenshot',
    platform: 'chrome',
    name: 'Web Page Screenshots',
    fullName: 'Microlink: Web Page Screenshots',
    icon: Camera,
    category: 'Screenshot API',
    accent: {
      text: 'pink7',
      bgSoft: 'pink0',
      bgEdge: 'pink1',
      highlight: 'pink5'
    },
    blurb:
      'Capture, annotate, and download website screenshots from Chrome’s side panel, single URLs or batches of 50, with social-ready frames.',
    highlights: [
      'Up to 50 URLs per batch',
      'Annotate before saving',
      'Social share frames',
      '24-hour capture history'
    ],
    mockup: ScreenshotExtensionMockup,
    glow: 'pink2'
  },
  {
    ...PDF_EXTENSION,
    slug: 'chrome/website-pdf',
    platform: 'chrome',
    name: 'Website to PDF',
    fullName: 'Microlink: Website to PDF',
    icon: FileText,
    category: 'PDF API',
    accent: ACCENT,
    blurb:
      'Convert websites to PDF in bulk: paste up to 100 links, pick paper format and margins, and download every document as a single ZIP.',
    highlights: [
      'Up to 100 URLs per batch',
      'Paper format & margins',
      'One ZIP for every PDF',
      '24-hour PDF history'
    ],
    mockup: PdfExtensionMockup,
    glow: 'violet2'
  },
  {
    ...SHARING_DEBUGGER_EXTENSION,
    slug: 'chrome/sharing-debugger',
    platform: 'chrome',
    name: 'Sharing Debugger',
    fullName: 'Microlink: Sharing Debugger',
    icon: Share2,
    category: 'Metadata API',
    accent: {
      text: 'grape7',
      bgSoft: 'grape0',
      bgEdge: 'grape1',
      highlight: 'grape5'
    },
    blurb:
      'Debug how any URL unfurls: score its sharing and SEO metadata, preview the link card across 8 platforms, and copy ready-to-paste fix tags.',
    highlights: [
      '17 sharing & SEO checks',
      '8 platform previews',
      'Copy-ready fix tags',
      'LLM fix prompt included'
    ],
    mockup: SharingDebuggerExtensionMockup,
    glow: 'grape2'
  }
]

export const getExtension = slug =>
  EXTENSIONS.find(extension => extension.slug === slug)
