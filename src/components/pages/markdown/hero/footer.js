import React from 'react'
import { ApiFooter } from 'components/patterns/BrowserToolbar/ApiFooter'
import {
  WordCountBadge,
  countWords,
  estimateTokens,
  formatCompactNumber
} from '../shared'

export const Footer = ({ apiUrl, displayedContent, isSaved }) => (
  <ApiFooter apiUrl={apiUrl} product='markdown'>
    {displayedContent && (
      <WordCountBadge>
        {isSaved && 'Excerpt: '}
        {formatCompactNumber(countWords(displayedContent))} words
        {' · '}
        {formatCompactNumber(estimateTokens(displayedContent))} tokens
      </WordCountBadge>
    )}
  </ApiFooter>
)
