import JSZip from 'jszip'

const fetchFile = async url => {
  if (!url) throw new Error('Missing file URL')
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Download failed with status ${response.status}`)
  }
  return response.arrayBuffer()
}

export const zipBlobs = files => {
  const zip = new JSZip()
  for (const { filename, blob } of files) {
    zip.file(filename, blob.arrayBuffer())
  }
  return zip.generateAsync({ type: 'blob' })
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
