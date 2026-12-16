import { useEffect, useState } from 'react'

const PREVIEW_PREFIX = 'Brand Preview'
const GENERIC_FAMILIES = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace',
  'ui-rounded',
  'emoji',
  'math',
  'fangsong',
  '-apple-system'
])

export const FONT_STATUS = {
  loading: 'loading',
  loaded: 'loaded',
  failed: 'failed',
  system: 'system'
}

const quote = family =>
  GENERIC_FAMILIES.has(family.toLowerCase())
    ? family
    : `"${family.replace(/"/g, '')}"`

const previewFamilyOf = family => `${PREVIEW_PREFIX} ${family}`

export const fontStackOf = (fonts, family) => {
  const font = fonts.find(candidate => candidate.family === family)
  const families = [
    ...(family ? [previewFamilyOf(family), family] : []),
    ...(font?.fallbacks ?? []),
    'sans-serif'
  ]
  return [...new Set(families)].map(quote).join(', ')
}

const loadFace = (family, file, registry) => {
  const face = new window.FontFace(
    previewFamilyOf(family),
    `url("${file.url}")`,
    {
      weight: file.weight ?? 'normal',
      style: file.style ?? 'normal'
    }
  )
  return face.load().then(registry.add)
}

const loadFont = async (font, registry) => {
  const files = (font.files ?? []).filter(file => file.url)
  if (files.length === 0) return FONT_STATUS.system
  const results = await Promise.allSettled(
    files.map(file => loadFace(font.family, file, registry))
  )
  return results.some(result => result.status === 'fulfilled')
    ? FONT_STATUS.loaded
    : FONT_STATUS.failed
}

export const useBrandFonts = fonts => {
  const [status, setStatus] = useState({})

  useEffect(() => {
    if (typeof window === 'undefined' || !window.FontFace) return undefined
    let cancelled = false
    const registered = []
    const registry = {
      add: face => {
        if (cancelled) return
        document.fonts.add(face)
        registered.push(face)
      }
    }
    setStatus(
      Object.fromEntries(fonts.map(font => [font.family, FONT_STATUS.loading]))
    )
    for (const font of fonts) {
      loadFont(font, registry).then(result => {
        if (cancelled) return
        setStatus(previous => ({ ...previous, [font.family]: result }))
      })
    }
    return () => {
      cancelled = true
      for (const face of registered) document.fonts.delete(face)
    }
  }, [fonts])

  return status
}
