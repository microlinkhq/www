import { theme } from 'theme'
import {
  Clock,
  Crosshair,
  PenLine,
  Layers,
  Monitor,
  Share2
} from 'lucide-react'
import React from 'react'

import { Link } from 'components/elements/Link'
import Meta from 'components/elements/Meta/Meta'
import Text from 'components/elements/Text'

import {
  ScreenshotStepConfigMini,
  ScreenshotStepResultMini,
  ScreenshotStepUrlMini
} from 'components/patterns/ExtensionStory/mockups'
import { ExtensionFeatures } from 'components/patterns/ExtensionStory/ExtensionFeatures'
import { ExtensionHero } from 'components/patterns/ExtensionStory/ExtensionHero'
import { ExtensionLanding } from 'components/patterns/ExtensionStory/ExtensionLanding'
import { ExtensionOverview } from 'components/patterns/ExtensionStory/ExtensionOverview'
import { ExtensionPricing } from 'components/patterns/ExtensionStory/ExtensionPricing'
import { ExtensionSteps } from 'components/patterns/ExtensionStory/ExtensionSteps'
import { getExtension } from 'components/patterns/ExtensionStory/extensions'
import { extensionStructured } from 'components/patterns/ExtensionStory/structured'

const EXTENSION = getExtension('chrome/website-screenshot')

const FEATURES = [
  {
    icon: Layers,
    title: 'Bulk capture, 50 at once',
    body: 'Paste up to 50 URLs and the extension captures them in sequence with live progress, then downloads everything together as a single ZIP archive.'
  },
  {
    icon: Share2,
    title: 'Social Sharing mode',
    body: 'Wrap any capture in a browser frame over a gradient background: a shareable image ready for social posts, changelogs, and launch threads.'
  },
  {
    icon: PenLine,
    title: 'Built-in annotation editor',
    body: 'Freehand pen, text, rectangles, and arrows with color and stroke controls. Zoom, undo/redo, and download the annotated result as a PNG.'
  },
  {
    icon: Monitor,
    title: 'Viewport presets',
    body: 'Desktop, tablet, and mobile presets with custom width and height overrides. Capture the visible viewport or the full scrolling page.'
  },
  {
    icon: Crosshair,
    title: 'Element targeting',
    body: 'Screenshot a single DOM element instead of the whole page. Type a CSS selector or point and click with the visual picker (experimental).'
  },
  {
    icon: Clock,
    title: '24-hour history',
    body: 'Your last 50 screenshots stay available for 24 hours with thumbnails. Re-edit, copy, download, or select several and export them as a ZIP.'
  }
]

const STEPS = [
  {
    kicker: 'Pick a URL',
    title: 'The side panel already knows where you are.',
    body: 'Open the extension and the current tab’s URL is pre-filled. Keep it, paste another one, or switch to bulk mode and drop in up to 50 links at once.',
    visual: <ScreenshotStepUrlMini />
  },
  {
    kicker: 'Choose your capture',
    title: 'Viewport, full page, or a single element.',
    body: 'Select a device preset or custom dimensions, toggle full-page capture, choose the image format, or target a specific DOM element with a CSS selector. Social Sharing mode adds the browser frame and gradient background.',
    visual: <ScreenshotStepConfigMini />
  },
  {
    kicker: 'Act on the result',
    title: 'Copy, download, annotate, or ZIP.',
    body: 'Preview appears inline: copy it to the clipboard as PNG, download it with a URL-based filename, or open the annotation editor. Bulk runs bundle every image into one ZIP, and everything lands in your 24-hour history.',
    visual: <ScreenshotStepResultMini />
  }
]

const WebsiteScreenshotExtensionPage = () => (
  <ExtensionLanding
    extension={EXTENSION}
    callToAction={{
      headlinePrefix: 'Ready to capture',
      headlineAccent: 'pixel-perfect screenshots',
      body: 'The extension runs on the Microlink Screenshot API, the same endpoint you can call from your own code to capture any URL at any viewport.'
    }}
  >
    <ExtensionHero
      extension={EXTENSION}
      headline='Capture, annotate, and share'
      headlineAccent='website screenshots'
      tryHref='/tools/website-screenshot'
    >
      <b>Microlink: Web Page Screenshots</b> lives in Chrome&apos;s side panel.
      Capture any URL (or 50 at once) in pixel-perfect quality, annotate the
      result in the built-in editor, and wrap it in a social-ready browser
      frame. Powered by the{' '}
      <Link href='/screenshot'>Microlink Screenshot API</Link>.
    </ExtensionHero>
    <ExtensionOverview
      extension={EXTENSION}
      title='Screenshots that skip the crop-and-cleanup step'
    >
      <Text as='p' css={theme({ pb: 4 })}>
        System screenshots capture your screen: browser chrome, notifications,
        and all. This extension captures the <i>page</i>: it renders the URL in
        a clean headless browser in the cloud and returns a pixel-perfect image
        at the exact viewport you choose. Desktop (1920×1080), tablet
        (768×1024), mobile (393×852), or any custom size, plus full-page capture
        that scrolls the entire document for you.
      </Text>
      <Text as='p'>
        It even suggests the tab you&apos;re looking at: open the side panel and
        the current URL is pre-filled, one click away from a capture. From
        there, copy it to the clipboard, download it, annotate it in the editor,
        or switch to Social Sharing mode and get a framed, gradient-backed image
        ready for X, LinkedIn, or your changelog.
      </Text>
    </ExtensionOverview>
    <ExtensionSteps
      extension={EXTENSION}
      title='Capture to share in three steps'
      steps={STEPS}
    />
    <ExtensionFeatures
      extension={EXTENSION}
      title='A full screenshot workflow in the side panel'
      features={FEATURES}
    />
    <ExtensionPricing
      extension={EXTENSION}
      infrastructure='Every capture runs on the same infrastructure that processes millions of screenshots per week for paying customers.'
    />
  </ExtensionLanding>
)

export const Head = () => (
  <Meta
    title='Website Screenshot Chrome Extension: Capture, Annotate, Share'
    noSuffix
    description='Capture website screenshots from Chrome’s side panel, single URLs or 50 in bulk. Annotate, add social-ready frames, and download as ZIP. Free.'
    schemaType='SoftwareApplication'
    structured={[
      extensionStructured({
        extension: EXTENSION,
        description:
          'Chrome extension to instantly capture web page screenshots, bulk capture, annotate, and generate shareable images without leaving your browser.'
      })
    ]}
  />
)

export default WebsiteScreenshotExtensionPage
