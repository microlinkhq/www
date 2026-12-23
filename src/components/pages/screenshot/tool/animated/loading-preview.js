import React from 'react'

import { ToolLoadingState } from 'components/patterns/Tools/ToolLoadingState'

export const LoadingPreview = ({
  videoUrl,
  previewImageUrl,
  isLoading,
  maxWidth,
  maxHeight,
  setVideoPainted
}) => (
  <ToolLoadingState
    label={isLoading ? 'Recording animated screenshot' : 'Loading video'}
    maxWidth={maxWidth}
    maxHeight={maxHeight}
  >
    {videoUrl && !isLoading && (
      <video
        src={videoUrl}
        poster={previewImageUrl}
        onLoadedData={() => setVideoPainted(true)}
        style={{
          position: 'absolute',
          opacity: 0,
          pointerEvents: 'none',
          width: 0,
          height: 0
        }}
      />
    )}
  </ToolLoadingState>
)
