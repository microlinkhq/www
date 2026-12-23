import React from 'react'

export const createAccent =
  color =>
    ({ children }) =>
      <span style={{ color }}>{children}</span>
