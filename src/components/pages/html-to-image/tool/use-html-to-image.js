import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useForcedError } from 'components/hook/use-forced-error'
import { trackEvent } from 'helpers/gtag'
import { normalizeApiError } from 'helpers/api-error'
import {
  activeValues,
  fillVariables,
  renderHtml,
  toRenderOptions
} from 'helpers/html-to-image'
import { DEFAULT_TEMPLATE, TEMPLATES } from '../templates'
import { GENERATE_EVENT, readTemplateParam, withTemplateParam } from '../shared'

export const EMPTY_HTML = 'Paste some HTML to turn into an image.'
export const RENDER_FAILED = 'The HTML could not be rendered.'

const initialOptions = () => ({
  ...toRenderOptions(),
  ...DEFAULT_TEMPLATE.options
})

export const useHtmlToImage = () => {
  const [html, setHtml] = useState(DEFAULT_TEMPLATE.html)
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE.value)
  const [options, setOptions] = useState(initialOptions)
  const [values, setValues] = useState(DEFAULT_TEMPLATE.variables)
  const [image, setImage] = useState(null)
  const [error, setError] = useState(null)
  const [inputError, setInputError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const shownError = useForcedError(error)
  const requestIdRef = useRef(0)
  const controllerRef = useRef(null)

  const invalidate = useCallback(() => {
    requestIdRef.current += 1
    controllerRef.current?.abort()
    setImage(null)
    setError(null)
    setIsLoading(false)
  }, [])

  const changeHtml = useCallback(
    value => {
      setHtml(value)
      setTemplate(null)
      setInputError('')
      invalidate()
    },
    [invalidate]
  )

  const changeOption = useCallback(
    (name, value) => {
      setOptions(previous => ({ ...previous, [name]: value }))
      invalidate()
    },
    [invalidate]
  )

  const changeValue = useCallback(
    (name, value) => {
      setValues(previous => ({ ...previous, [name]: value }))
      invalidate()
    },
    [invalidate]
  )

  const changeSize = useCallback(
    ({ width, height }) => {
      setOptions(previous => ({ ...previous, width, height }))
      invalidate()
    },
    [invalidate]
  )

  const loadTemplate = useCallback(
    value => {
      const picked = TEMPLATES.find(item => item.value === value)
      if (!picked) return false
      setTemplate(picked.value)
      setHtml(picked.html)
      setOptions(previous => ({ ...previous, ...picked.options }))
      setValues(picked.variables)
      setInputError('')
      invalidate()
      return true
    },
    [invalidate]
  )

  const pickTemplate = useCallback(
    value => {
      if (!loadTemplate(value)) return
      const { location, history } = globalThis
      history?.replaceState(
        history.state,
        '',
        withTemplateParam(location.href, value)
      )
    },
    [loadTemplate]
  )

  useEffect(() => {
    const value = readTemplateParam(globalThis.location?.search ?? '')
    if (value) loadTemplate(value)
  }, [loadTemplate])

  const generate = useCallback(async () => {
    if (isLoading) return
    if (!html.trim()) {
      setInputError(EMPTY_HTML)
      return
    }
    trackEvent(GENERATE_EVENT)
    const requestId = ++requestIdRef.current
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setInputError('')
    setError(null)
    setImage(null)
    setIsLoading(true)
    try {
      const rendered = await renderHtml(html, options, values, {
        signal: controller.signal
      })
      if (requestId === requestIdRef.current) setImage(rendered)
      else URL.revokeObjectURL(rendered.src)
    } catch (err) {
      if (requestId === requestIdRef.current) {
        setError(normalizeApiError.fromMql(err, RENDER_FAILED))
      }
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false)
    }
  }, [html, options, values, isLoading])

  const dismissError = useCallback(() => setError(null), [])

  useEffect(() => () => image && URL.revokeObjectURL(image.src), [image])

  useEffect(
    () => () => {
      requestIdRef.current += 1
      controllerRef.current?.abort()
    },
    []
  )

  const previewHtml = useMemo(
    () => fillVariables(html, activeValues(html, values)),
    [html, values]
  )

  return {
    html,
    previewHtml,
    template,
    options,
    values,
    image,
    error: shownError,
    inputError,
    isLoading,
    changeHtml,
    changeOption,
    changeSize,
    changeValue,
    dismissError,
    pickTemplate,
    generate
  }
}
