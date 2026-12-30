import { transition } from 'theme'
import {
  Maximize,
  Layers,
  Smartphone,
  Film,
  Code as CodeIcon,
  FileText as FileTextIcon,
  Map as MapIcon,
  Download as DownloadIcon,
  Images as ImagesIcon,
  Mail as MailIcon,
  Phone as PhoneIcon,
  MessageSquareQuote as PostIcon,
  ScanSearch as InspectIcon,
  Palette as PaletteIcon
} from 'lucide-react'

import { Camera as CameraIcon } from 'components/icons/Camera'
import { BookImage as BookImageIcon } from 'components/icons/BookImage'
import { Bug as BugIcon } from 'components/icons/Bug'
import EmbedToolPreview from 'components/patterns/Tools/EmbedToolPreview'
import SitemapPreview from 'components/patterns/Tools/SitemapPreview'
import DesignMdPreview from 'components/patterns/Tools/DesignMdPreview'
import VideoDownloaderPreview from 'components/patterns/Tools/VideoDownloaderPreview'
import ImageExtractorPreview from 'components/patterns/Tools/ImageExtractorPreview'
import EmailExtractorPreview from 'components/patterns/Tools/EmailExtractorPreview'
import PhoneNumberExtractorPreview from 'components/patterns/Tools/PhoneNumberExtractorPreview'
import HtmlToImagePreview from 'components/patterns/Tools/HtmlToImagePreview'
import TweetScreenshotPreview from 'components/patterns/Tools/TweetScreenshotPreview'
import LinkedInPostInspectorPreview from 'components/patterns/Tools/LinkedInPostInspectorPreview'

export function toolListItems () {
  return TOOLS.flatMap(section => section.tools).map((tool, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: `https://microlink.io${tool.href}`,
    name: tool.title
  }))
}

export const TOOLS = [
  {
    category: 'Screenshots',
    description:
      'Turn any URL into a pixel-perfect image. Choose the right tool for your workflow: single captures, full-page scrolls, bulk exports, or mobile viewports.',
    tools: [
      {
        title: 'Website Screenshot',
        description:
          'The fastest way to capture any website. Paste a URL, pick a viewport, and get a high-resolution PNG or JPEG in seconds. Supports custom overlays and backgrounds.',
        href: '/tools/website-screenshot',
        icon: CameraIcon,
        image: 'https://cdn.microlink.io/screenshot/browser/dark/apple.png',
        featured: true,
        animation: [
          'scale(1.67) translateY(16%)',
          'scale(1.35) translateY(15%)'
        ],
        styles: {
          maxHeight: '100%',
          objectFit: 'contain',
          transition: `transform ${transition.long}`
        }
      },
      {
        title: 'Full Page Screenshot',
        description:
          'Scroll-capture an entire page from top to bottom in one image. Perfect for design reviews, archiving, and documentation.',
        href: '/tools/website-screenshot/full-page',
        icon: Maximize,
        image: '/images/screenshot-scroll.png',
        animation: ['scale(1) translateY(-75%)', 'scale(1)'],
        styles: {
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          position: 'absolute',
          top: '10%',
          width: ['85%', '60%', '90%'],
          objectFit: 'cover',
          transition: 'transform 1200ms cubic-bezier(0.4, 0, 0.2, 1)',
          transformOrigin: 'top center'
        }
      },
      {
        title: 'Bulk Screenshots',
        description:
          'Paste up to 25 URLs and capture them all at once. Download every screenshot as a ZIP file. Great for competitive analysis and monitoring.',
        href: '/tools/website-screenshot/bulk',
        icon: BookImageIcon,
        image: '/images/screenshot-bulk.png',
        animation: ['scale(1.5) rotate(0deg)', 'scale(1.3) rotate(-10deg)'],
        styles: {
          maxHeight: '100%',
          objectFit: 'contain',
          transition: `transform ${transition.long}`,
          transformOrigin: 'center center'
        }
      },
      {
        title: 'Mobile Screenshot',
        description:
          'Emulate real mobile devices and capture responsive layouts. Test how your site looks on iPhone, Pixel, and more.',
        href: '/tools/website-screenshot/mobile',
        icon: Smartphone,
        image: '/images/screenshot-mobile.png',
        animation: ['scale(1.1) translateY(-8%)', 'scale(1.4)'],
        styles: {
          mt: '310px',
          maxWidth: '290px',
          objectFit: 'contain',
          transition: `transform ${transition.long}`,
          transformOrigin: 'center center'
        }
      },
      {
        title: 'Animated Screenshot',
        description:
          'Capture an animated screenshot of any website. Get a GIF or MP4 file in seconds with the motion that the webpage has. Create rich previews.',
        href: '/tools/website-screenshot/animated',
        icon: Film,
        image: 'https://cdn.microlink.io/www/tools/animated-screenshot.mp4',
        animation: ['scale(1.2) translateY(10%)', 'scale(1)'],
        styles: {
          width: ['90%', '90%', '80%', '80%'],
          marginTop: ['60px', '200px', '50px', '75px'],
          transition: 'transform 600ms cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
        }
      },
      {
        title: 'Tweet Screenshot',
        description:
          'Paste the link to a post on X and download a PNG of the real post, in light or dark mode. Not a redrawn template: the card X itself draws. No login required.',
        href: '/tools/tweet-screenshot',
        icon: PostIcon,
        preview: TweetScreenshotPreview
      }
    ]
  },
  {
    category: 'Images',
    description:
      'Save the images a page already has, or render your own HTML and CSS as a new one.',
    tools: [
      {
        title: 'HTML to Image',
        description:
          'Paste HTML and CSS, or start from an Open Graph template, and get a PNG or JPG image rendered in a real Chrome browser. No login required.',
        href: '/tools/html-to-image',
        icon: CodeIcon,
        preview: HtmlToImagePreview
      },
      {
        title: 'Image Extractor',
        description:
          'Paste a link and see every image on the page with its size and format. Download one, or all of them in a ZIP. No login required.',
        href: '/tools/image-extractor',
        icon: ImagesIcon,
        preview: ImageExtractorPreview
      }
    ]
  },
  {
    category: 'Contacts',
    description:
      'Pull the ways to reach someone out of a page or a block of text, ready to paste into a sheet.',
    tools: [
      {
        title: 'Email Extractor',
        description:
          'Paste a link or any text and get every email address in it. Copy the list or download a CSV. No login required.',
        href: '/tools/email-extractor',
        icon: MailIcon,
        preview: EmailExtractorPreview
      },
      {
        title: 'Phone Number Extractor',
        description:
          'Find the phone numbers in a page or a block of text and get them all in international format. Choose a country to read local numbers too. No login required.',
        href: '/tools/phone-number-extractor',
        icon: PhoneIcon,
        preview: PhoneNumberExtractorPreview
      }
    ]
  },
  {
    category: 'Metadata',
    description:
      'Inspect, debug, and validate the metadata behind any URL. See exactly what search engines and social platforms see before you publish.',
    tools: [
      {
        title: 'Sharing Debugger',
        description:
          'Validate Open Graph, Twitter Cards, JSON-LD, microdata, and every other meta tag in one place. Preview how your URL renders on Facebook, X, LinkedIn, Slack, and more, before you hit publish.',
        href: '/tools/sharing-debugger',
        icon: BugIcon,
        image: '/images/sharing-debugger.png',
        featured: true,
        animation: ['scale(1) translateY(-70%)', 'scale(1)'],
        styles: {
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          position: 'absolute',
          top: ['25%', '10%'],
          width: ['300px', '450px', '550px'],
          objectFit: 'cover',
          transition: 'transform 1200ms cubic-bezier(0.4, 0, 0.2, 1)',
          transformOrigin: 'top center'
        }
      },
      {
        title: 'LinkedIn Post Inspector',
        description:
          'Paste a URL to see the card LinkedIn will show when it is shared, and which og:title, og:description, og:image and og:url tags are missing. No LinkedIn login.',
        href: '/tools/linkedin-post-inspector',
        icon: InspectIcon,
        preview: LinkedInPostInspectorPreview
      },
      {
        title: 'Sitemap Extractor',
        description:
          "Find and list all the pages in a website's sitemap, or the links of its home page when there is none. Filter by path, then copy or download the list.",
        href: '/tools/sitemap',
        icon: MapIcon,
        preview: SitemapPreview
      },
      {
        title: 'DESIGN.md Generator',
        description:
          'Extract any website’s design system: colors, fonts, type scale, components, radius and spacing. Preview it and download a DESIGN.md for your coding agent.',
        href: '/tools/design-md',
        icon: PaletteIcon,
        preview: DesignMdPreview
      }
    ]
  },
  {
    category: 'PDF',
    description:
      'Convert any URL into a clean, high-fidelity PDF document. Choose paper size, orientation, margins, and more. Download or share the result instantly.',
    tools: [
      {
        title: 'Website to PDF',
        description:
          'Save any web page as a PDF. Pick your paper format, orientation, and appearance. Download a high-fidelity document in seconds. No login required.',
        href: '/tools/website-to-pdf',
        icon: FileTextIcon,
        image: '/images/pdf-tool.png',
        animation: ['scale(1) translateY(-70%)', 'scale(1)'],
        styles: {
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          position: 'absolute',
          top: '10%',
          width: ['85%', '60%', '95%'],
          objectFit: 'cover',
          transition: 'transform 2000ms cubic-bezier(0.4, 0, 0.2, 1)',
          transformOrigin: 'top center'
        }
      },
      {
        title: 'Bulk PDF',
        description:
          'Paste up to 25 URLs and convert them all to PDF at once. Download every document as a ZIP file. Great for archiving and batch exports.',
        href: '/tools/website-to-pdf/bulk',
        icon: Layers,
        image: '/images/bulk-pdf-tool.png',
        animation: ['scale(1.05)', 'scale(1)'],
        styles: {
          position: 'absolute',
          top: '5%',
          width: ['85%', '60%', '95%'],
          objectFit: 'contain',
          transition: `transform ${transition.long}`
        }
      }
    ]
  },
  {
    category: 'Markdown',
    description:
      'Convert any webpage into clean, structured markdown. Extract content from blogs, docs, and SPAs. Edit, copy, or download the result instantly.',
    tools: [
      {
        title: 'Website to Markdown',
        description:
          'Turn any URL into clean, structured markdown. Supports ad blocking, HTML selectors, JavaScript rendering, and inline editing. Copy or download the result. No login required.',
        href: '/tools/url-to-markdown',
        icon: FileTextIcon,
        image: '/images/url-to-markdown.jpg',
        featured: true,
        animation: ['scale(1.3) translateY(-25%)', 'scale(1)'],
        styles: {
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          position: 'absolute',
          top: ['25%', '7%'],
          width: ['300px', '450px', '550px'],
          objectFit: 'cover',
          transition: 'transform 768ms cubic-bezier(0.4, 0, 0.2, 1)',
          transformOrigin: 'top center'
        }
      }
    ]
  },
  {
    category: 'Embedding',
    description:
      'Turn any URL into a ready-to-paste embed. Works with any link. For 300+ providers like YouTube, Spotify, X, and Figma you get the native preview straight from the source, and every other URL is rendered as a rich preview card.',
    tools: [
      {
        title: 'Embed URL',
        description:
          'Paste any URL and copy a ready-to-paste embed. Works with any link: for YouTube, Spotify, X, Figma, and 300+ providers you get the native preview from the source; everything else is rendered as a rich preview card. No login required.',
        href: '/tools/embed-url',
        icon: CodeIcon,
        preview: EmbedToolPreview,
        featured: true
      }
    ]
  },
  {
    category: 'Video',
    description:
      'Pull the video file out of a link. Paste a post or a page and get the file the platform serves, ready to preview and save.',
    tools: [
      {
        title: 'Video Downloader',
        description:
          'Paste a link from X, Facebook, Streamable or any page that plays its own video file and download the original, usually MP4. No app, no watermark, no login required.',
        href: '/tools/video-downloader',
        icon: DownloadIcon,
        preview: VideoDownloaderPreview,
        featured: true
      }
    ]
  }
]

const ALL_TOOLS = TOOLS.flatMap(section => section.tools)

export const findTool = href => ALL_TOOLS.find(tool => tool.href === href)
