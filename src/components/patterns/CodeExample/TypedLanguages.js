import React, { useState, useEffect } from 'react'
import styled, { keyframes } from 'styled-components'
import { theme } from 'theme'
import { humanList } from 'helpers/human-list'
import { visuallyHiddenCss } from 'helpers/visually-hidden'

const LANGUAGES = ['JavaScript', 'Python', 'Ruby', 'PHP', 'Golang']
const TYPE_SPEED_MS = 90
const DELETE_SPEED_MS = 60
const HOLD_TYPED_MS = 2000
const BETWEEN_WORDS_MS = 250

const cursorBlink = keyframes`
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
`

const TypedLanguage = styled('span')`
  color: ${({ $accent }) => $accent};
`

const TypedCursor = styled('span')`
  ${theme({ display: 'inline-block', ml: 1 })};
  color: ${({ $accent }) => $accent};
  animation: ${cursorBlink} 1s step-end infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const useTypedLanguage = () => {
  const [languageIndex, setLanguageIndex] = useState(0)
  const [typedLanguage, setTypedLanguage] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const currentLanguage = LANGUAGES[languageIndex]
    const hasTypedWholeWord = !isDeleting && typedLanguage === currentLanguage
    const hasDeletedWholeWord = isDeleting && typedLanguage.length === 0

    const delay = hasTypedWholeWord
      ? HOLD_TYPED_MS
      : hasDeletedWholeWord
        ? BETWEEN_WORDS_MS
        : isDeleting
          ? DELETE_SPEED_MS
          : TYPE_SPEED_MS

    const timer = setTimeout(() => {
      if (hasTypedWholeWord) {
        setIsDeleting(true)
      } else if (hasDeletedWholeWord) {
        setIsDeleting(false)
        setLanguageIndex(index => (index + 1) % LANGUAGES.length)
      } else {
        const typedLength = typedLanguage.length + (isDeleting ? -1 : 1)
        setTypedLanguage(currentLanguage.slice(0, typedLength))
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [typedLanguage, isDeleting, languageIndex])

  return typedLanguage
}

export const TypedLanguages = ({ accent }) => {
  const typedLanguage = useTypedLanguage()

  return (
    <>
      <span css={visuallyHiddenCss}>{humanList(LANGUAGES)}</span>
      <TypedLanguage $accent={accent} aria-hidden='true'>
        {typedLanguage}
        <TypedCursor $accent={accent}>|</TypedCursor>
      </TypedLanguage>
    </>
  )
}
