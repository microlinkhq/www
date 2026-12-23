import { toolStructuredData } from 'components/patterns/Tools/structured-data'
import { FAQ_ITEMS } from './faq'
import { STEPS } from './how-it-works'
import { TOOL_NAME, TOOL_URL } from './shared'

export const STRUCTURED_DATA = toolStructuredData({
  name: TOOL_NAME,
  url: TOOL_URL,
  description:
    'Paste a link to a post or web page and download its video as the original file, usually MP4.',
  category: 'MultimediaApplication',
  keywords:
    'video downloader, online video downloader, download video from link, download video from url, mp4 downloader, twitter video downloader, x video downloader, facebook video downloader, instagram video downloader, instagram reels downloader, tiktok video downloader, youtube video downloader',
  howTo: {
    name: 'How to download a video from a link',
    steps: STEPS
  },
  faqItems: FAQ_ITEMS
})
