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
  const [lastOpenOnly, setLastOpenOnly] = useState(null)
  const controllerRef = useRef(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  const save = async ({ images, busy, read, concurrency, toOutcome }) => {
    const controller = new AbortController()
    const { signal } = controller
    controllerRef.current = controller
    setState({ ...IDLE, busy })
    const result = await readImages(images, read, { concurrency, signal })
    if (signal.aborted) return

    const { files, blocked, unavailable } = result
    const outcome = { ...toOutcome(result), saved: files.length }
    try {
      await saveFiles(files, { archive, signal })
    } catch {
      Object.assign(outcome, { saved: 0, isZipFailed: true })
    }
    if (signal.aborted) return

    const notSaved = [...blocked, ...unavailable]
      .filter(({ inline }) => !inline)
      .map(({ url }) => url)
    setOpenOnly(current => new Set([...current, ...notSaved]))
    setLastOpenOnly(images.length === 1 ? notSaved[0] : null)
    setState({ ...IDLE, ...outcome })
  }

  const download = (images, busy) => {
    trackEvent('image extractor download', { images: images.length })
    return save({
      images,
      busy,
      read: readDirect,
      concurrency: DIRECT_CONCURRENCY,
      toOutcome: ({ blocked, unavailable }) => ({
        blocked,
        failed: unavailable
      })
    })
  }

  return {
    ...state,
    openOnly,
    lastOpenOnly,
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
        read: readThroughApi,
        concurrency: API_CONCURRENCY,
        toOutcome: ({ blocked, unavailable, quotaError }) => ({
          failed: [...blocked, ...unavailable],
          error: quotaError
        })
      })
    }
  }
}
