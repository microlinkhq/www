import {
  attributesOf,
  DEFAULT_REFERRER_POLICY,
  FRAME_TITLE
} from './provider-frame'

const PLUGIN_BASE = 'https://www.facebook.com/plugins/'

const PLUGIN_ALLOW =
  'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share'

const FACEBOOK_MARKUP =
  /^\s*(?:<div id="fb-root"><\/div>\s*)?(?:<script\s[^<>]*><\/script>\s*)?<div\s([^<>]*)>\s*(?:<blockquote(?![^\s>])(?:(?!<\/blockquote>)[\s\S])*<\/blockquote>\s*)?<\/div>\s*$/i

const FACEBOOK_HOST = /(^|\.)facebook\.com$/

const PLUGINS = {
  'fb-video': {
    path: 'video.php',
    showText: false,
    scrolling: 'no',
    style: { width: '100%', aspectRatio: '16 / 9' }
  },
  'fb-post': {
    path: 'post.php',
    showText: true,
    scrolling: 'auto',
    style: { width: '100%', maxWidth: '500px', height: '600px' }
  }
}

const REEL_PATH = /^\/reel\//

const REEL_STYLE = { width: '100%', maxWidth: '360px', aspectRatio: '9 / 16' }

const styleOf = ({ style, href }) =>
  REEL_PATH.test(new URL(href).pathname) ? REEL_STYLE : style

const isFacebookUrl = value => {
  try {
    const { protocol, hostname } = new URL(value)
    return protocol === 'https:' && FACEBOOK_HOST.test(hostname)
  } catch {
    return false
  }
}

const widgetOf = attributes => {
  const name = attributes.class
    ?.split(/\s+/)
    .find(name => Object.hasOwn(PLUGINS, name))
  const href = attributes['data-href']
  return name && isFacebookUrl(href) ? { ...PLUGINS[name], href } : undefined
}

export const parseFacebookWidget = html => {
  const match = FACEBOOK_MARKUP.exec(html)
  const widget = match && widgetOf(attributesOf(match[1]))
  if (!widget) return null
  const { path, showText, scrolling, href } = widget
  const query = new URLSearchParams({ href, show_text: showText })
  return {
    frame: {
      src: `${PLUGIN_BASE}${path}?${query}`,
      title: FRAME_TITLE,
      scrolling,
      referrerPolicy: DEFAULT_REFERRER_POLICY,
      allow: PLUGIN_ALLOW,
      allowFullScreen: true,
      style: { border: 0, ...styleOf(widget) }
    }
  }
}
