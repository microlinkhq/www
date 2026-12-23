import { afterEach, describe, expect, test, vi } from 'vitest'

import { REVOKE_DELAY_MS, saveBlob } from '../../../src/helpers/save-blob'

describe('saveBlob', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  test('clicks an attached download link named after the file, then frees the blob', () => {
    vi.useFakeTimers()
    const clicked = []
    const attached = new Set()
    vi.stubGlobal('document', {
      body: { appendChild: node => attached.add(node) },
      createElement: () => ({
        click () {
          clicked.push({
            href: this.href,
            download: this.download,
            attached: attached.has(this)
          })
        },
        remove () {
          attached.delete(this)
        }
      })
    })
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:video')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockReturnValue()

    saveBlob(new Blob(['x']), 'clip.mp4')

    expect(clicked).toEqual([
      { href: 'blob:video', download: 'clip.mp4', attached: true }
    ])
    expect(attached.size).toBe(0)
    vi.advanceTimersByTime(REVOKE_DELAY_MS - 1)
    expect(revoke).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(revoke).toHaveBeenCalledWith('blob:video')
  })
})
