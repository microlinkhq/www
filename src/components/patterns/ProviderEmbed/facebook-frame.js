import { attributesOf, FRAME_ALLOW, FRAME_TITLE } from './provider-frame'

const PLUGIN_BASE = 'https://www.facebook.com/plugins/'

const DIV_TAG = /<div\s([^<>]*)>/gi

const FACEBOOK_HOST = /(^|\.)facebook\.com$/

const PLUGINS = {
  'fb-video': {
    path: 'video.php',
    showText: false,
    style: { width: '100%', aspectRatio: '16 / 9' }
  },
  'fb-post': {
    path: 'post.php',
    showText: true,
    style: { width: '100%', maxWidth: '500px', height: '600px' }
  }
}

const isFacebookUrl = value => {
  try {
    const { protocol, hostname } = new URL(value)
    return protocol === 'https:' && FACEBOOK_HOST.test(hostname)
  } catch {
    return false
  }
}

const widgetOf = attributes => {
  const name = attributes.class?.split(/\s+/).find(name => name in PLUGINS)
  const href = attributes['data-href']
  return name && isFacebookUrl(href) ? { ...PLUGINS[name], href } : undefined
}

export const parseFacebookWidget = html => {
  for (const [, tag] of html.matchAll(DIV_TAG)) {
    const widget = widgetOf(attributesOf(tag))
    if (!widget) continue
    const { path, showText, style, href } = widget
    const query = new URLSearchParams({ href, show_text: showText })
    return {
      frame: {
        src: `${PLUGIN_BASE}${path}?${query}`,
        title: FRAME_TITLE,
        scrolling: 'no',
        allow: FRAME_ALLOW,
        allowFullScreen: true,
        style: { border: 0, ...style }
      }
    }
  }
  return null
}
