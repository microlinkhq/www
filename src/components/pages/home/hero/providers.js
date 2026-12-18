import React from 'react'
import {
  siFacebook,
  siGoogle,
  siGooglemaps,
  siInstagram,
  siTiktok,
  siX,
  siYoutube
} from 'simple-icons'
import { AMAZON, LINKEDIN } from 'components/patterns/BrandName/brands'

export const PROVIDERS = [
  { key: 'amazon', label: 'Amazon', icon: AMAZON, demo: 'extract' },
  { key: 'facebook', label: 'Facebook', icon: siFacebook, demo: 'facebook' },
  { key: 'googlemaps', label: 'Google Maps', icon: siGooglemaps, demo: 'maps' },
  { key: 'google', label: 'Google Search', icon: siGoogle, demo: 'search' },
  {
    key: 'instagram',
    label: 'Instagram',
    icon: siInstagram,
    demo: 'instagram'
  },
  { key: 'linkedin', label: 'LinkedIn', icon: LINKEDIN, demo: 'metadata' },
  { key: 'tiktok', label: 'TikTok', icon: siTiktok, demo: 'tiktok' },
  { key: 'x', label: 'X/Twitter', icon: siX, demo: 'xarticle' },
  { key: 'youtube', label: 'YouTube', icon: siYoutube, demo: 'lyrics' }
]

export const ProviderGlyph = ({ icon, size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill={`#${icon.hex}`}
    aria-hidden='true'
  >
    <path d={icon.path} />
  </svg>
)
