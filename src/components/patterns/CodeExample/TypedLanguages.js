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

const runAfter = (delayMs, step) => {
  const timer = setTimeout(step, delayMs)
  return () => clearTimeout(timer)
}

const useTypedLanguage = () => {
  const [languageIndex, setLanguageIndex] = useState(0)
  const [typedLanguage, setTypedLanguage] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const currentLanguage = LANGUAGES[languageIndex]

    if (!isDeleting && typedLanguage === currentLanguage) {
      return runAfter(HOLD_TYPED_MS, () => setIsDeleting(true))
    }

    if (isDeleting && typedLanguage.length === 0) {
      return runAfter(BETWEEN_WORDS_MS, () => {
        setIsDeleting(false)
        setLanguageIndex(index => (index + 1) % LANGUAGES.length)
      })
    }

    const typedLength = typedLanguage.length + (isDeleting ? -1 : 1)

    return runAfter(isDeleting ? DELETE_SPEED_MS : TYPE_SPEED_MS, () =>
      setTypedLanguage(currentLanguage.slice(0, typedLength))
    )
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
