import React from 'react'

import {
  HIDDEN_PRELOAD_STYLE,
  ToolLoadingState
} from 'components/patterns/Tools/ToolLoadingState'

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
        style={HIDDEN_PRELOAD_STYLE}
      />
    )}
  </ToolLoadingState>
)
