import JSZip from 'jszip'

const fetchFile = async url => {
  if (!url) throw new Error('Missing file URL')
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Download failed with status ${response.status}`)
  }
  return response.arrayBuffer()
}

const toKey = name => name.toLowerCase()

export const uniqueNames = names => {
  const reserved = new Set(names.map(toKey))
  const used = new Set()
  return names.map(name => {
    let unique = name
    for (let n = 2; used.has(toKey(unique)); n++) {
      const candidate = `${name}-${n}`
      if (!reserved.has(toKey(candidate))) unique = candidate
    }
    used.add(toKey(unique))
    return unique
  })
}

export const zipFiles = async files => {
  const zip = new JSZip()
  const downloads = await Promise.allSettled(
    files.map(async ({ url, filename }) =>
      zip.file(filename, await fetchFile(url))
    )
  )
  const failed = downloads.filter(({ status }) => status === 'rejected').length
  const blob =
    failed === files.length ? null : await zip.generateAsync({ type: 'blob' })
  return { blob, failed }
}

export const ZIP_FAILED = 'Couldn’t create the ZIP. Try downloading it again.'

export const getZipError = ({ failed, total }) => {
  if (failed === 0) return ''
  if (failed < total) {
    return `${failed} of ${total} files couldn’t be downloaded. The ZIP has the rest.`
  }
  const files = total === 1 ? 'the file' : `any of the ${total} files`
  return `Couldn’t download ${files}. Try again, or generate them again if they’ve expired.`
}
