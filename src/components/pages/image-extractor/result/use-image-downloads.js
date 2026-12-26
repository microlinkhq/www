import { useEffect, useRef, useState } from 'react'
import { trackEvent } from 'helpers/gtag'
import {
  API_CONCURRENCY,
  DIRECT_CONCURRENCY,
  readDirect,
  readImages,
  readThroughApi
} from 'helpers/image-extractor'
import { saveBlob } from 'helpers/save-blob'

const IDLE = {
  busy: null,
  saved: 0,
  blocked: [],
  failed: [],
  error: null,
  isZipFailed: false
}

const SELECTION = 'selection'
const API = 'api'

const saveFiles = async (files, { archive, signal }) => {
  if (files.length === 0) return
  if (files.length === 1) {
    saveBlob(files[0].blob, files[0].filename)
    return
  }
  const { zipBlobs } = await import('helpers/zip-files')
  const zip = await zipBlobs(files)
  if (!signal.aborted) saveBlob(zip, archive)
}

export const useImageDownloads = archive => {
  const [state, setState] = useState(IDLE)
  const [openOnly, setOpenOnly] = useState(() => new Set())
  const controllerRef = useRef(null)
  const apiBlobsRef = useRef(new Map())

  useEffect(() => () => controllerRef.current?.abort(), [])

  const readWithoutApi = async (image, options) =>
    apiBlobsRef.current.get(image.url) ?? readDirect(image, options)

  const readOnceThroughApi = async image => {
    const blob = await readThroughApi(image)
    apiBlobsRef.current.set(image.url, blob)
    return blob
  }

  const save = async ({ images, busy, read, concurrency, toOutcome }) => {
    const controller = new AbortController()
    const { signal } = controller
    controllerRef.current = controller
    setState({ ...IDLE, busy })
    const result = await readImages(images, read, { concurrency, signal })
    if (signal.aborted) return

    const { files } = result
    const outcome = { ...toOutcome(result), saved: files.length }
    try {
      await saveFiles(files, { archive, signal })
    } catch {
      outcome.isZipFailed = true
    }
    setState({ ...IDLE, ...outcome })
    return result
  }

  const updateOpenOnly = (images, { blocked, unavailable }) => {
    const notSaved = [...blocked, ...unavailable].filter(
      ({ inline }) => !inline
    )
    setOpenOnly(current => {
      const next = new Set(current)
      for (const { url } of images) next.delete(url)
      for (const { url } of notSaved) next.add(url)
      return next
    })
  }

  const download = async (images, busy) => {
    trackEvent('image extractor download', { images: images.length })
    const result = await save({
      images,
      busy,
      read: readWithoutApi,
      concurrency: DIRECT_CONCURRENCY,
      toOutcome: ({ blocked, unavailable }) => ({
        blocked,
        failed: unavailable
      })
    })
    if (result) updateOpenOnly(images, result)
  }

  return {
    ...state,
    openOnly,
    isSavingSelection: state.busy === SELECTION,
    isSavingThroughApi: state.busy === API,
    downloadOne: image => download([image], image.url),
    downloadSelection: images => download(images, SELECTION),
    downloadBlocked: () => {
      trackEvent('image extractor api download', {
        images: state.blocked.length
      })
      return save({
        images: state.blocked,
        busy: API,
        read: readOnceThroughApi,
        concurrency: API_CONCURRENCY,
        toOutcome: ({ blocked, unread, error }) => ({
          blocked: unread,
          failed: blocked,
          error
        })
      })
    }
  }
}
