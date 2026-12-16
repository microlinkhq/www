import React, { useMemo, useState } from 'react'
import { Globe } from 'lucide-react'
import { theme } from 'theme'
import { domainIconUrl } from 'helpers/unavatar'
import Box from '../Box'
import LucideIcon from '../../icons/Lucide'
import { StyledImage } from './styles'

const FallbackIcon = ({ style }) => (
  <Box
    aria-hidden='true'
    style={style}
    css={theme({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      bg: 'gray0',
      color: 'black50',
      borderRadius: 2,
      border: 1,
      borderColor: 'black10',
      overflow: 'hidden'
    })}
  >
    <LucideIcon icon={Globe} size={[1, 1, 1, 1]} />
  </Box>
)

const iconOfUrl = url => {
  try {
    return domainIconUrl(new URL(url).hostname)
  } catch {
    return ''
  }
}

export const MicrolinkLogo = ({ url, src, style, ...props }) => {
  const [hasError, setHasError] = useState(false)
  const [prevSource, setPrevSource] = useState({ src, url })

  if (prevSource.src !== src || prevSource.url !== url) {
    setPrevSource({ src, url })
    setHasError(false)
  }

  const logoSrc = useMemo(() => src || iconOfUrl(url), [src, url])

  if (!logoSrc || hasError) {
    return <FallbackIcon style={style} />
  }

  return (
    <StyledImage
      alt={`Logo for ${url}`}
      src={logoSrc}
      style={style}
      onLazyError={() => setHasError(true)}
      {...props}
    />
  )
}
