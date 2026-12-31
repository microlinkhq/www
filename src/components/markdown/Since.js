import React from 'react'

export const Since = ({ from }) => (
  <span suppressHydrationWarning>
    {new Date().getFullYear() - new Date(from).getUTCFullYear()}
  </span>
)
