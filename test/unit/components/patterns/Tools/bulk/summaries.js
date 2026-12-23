import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { PartialDownload } from '../../../../../../src/components/patterns/Tools/bulk/FailureSummary'
import { HistoryPanel } from '../../../../../../src/components/patterns/Tools/bulk/HistoryPanel'
import { SuccessSummary } from '../../../../../../src/components/patterns/Tools/bulk/SuccessSummary'
import { renderMarkup } from '../../../../../utils/render-markup'
import { renderStyles, rulesOf } from '../../../../../utils/render-styles'
import { colors } from '../../../../../../src/theme'

vi.mock('components/elements/Text', async importOriginal => {
  const { compileCssProp } = await import(
    '../../../../../utils/compile-css-prop'
  )
  return compileCssProp(await importOriginal())
})

describe('SuccessSummary', () => {
  const render = props =>
    renderMarkup(<SuccessSummary title='Ready' totals={[]} {...props} />)

  test('announces the ZIP while it builds, fails, and downloads', () => {
    const building = render({ isZipping: true, zipError: '' })
    expect(building).toContain('role="status"')
    expect(building).toContain('Creating your ZIP file…')

    const failed = render({ isZipping: false, zipError: 'ZIP failed' })
    expect(failed).toContain('role="alert"')
    expect(failed).toContain('ZIP failed')
    expect(failed).not.toContain('downloading')

    const ready = render({ isZipping: false, zipError: '' })
    expect(ready).toContain('role="status"')
    expect(ready).toContain('Your ZIP file is downloading.')
  })

  test('paints only a failed ZIP red', () => {
    const rules = (zipError, role) =>
      rulesOf(
        renderStyles(
          <SuccessSummary title='Ready' totals={[]} zipError={zipError} />
        ),
        `role="${role}"`
      )

    expect(rules('ZIP failed', 'alert')).toContain(`color:${colors.red9}`)
    expect(rules('', 'status')).toContain(`color:${colors.black50}`)
  })

  test('joins the totals it has', () => {
    expect(render({ totals: ['Total time: 1s', null] })).toContain(
      'Total time: 1s<'
    )
    expect(render({ totals: ['Total time: 1s', '2 MB'] })).toContain(
      'Total time: 1s · 2 MB'
    )
  })
})

describe('PartialDownload', () => {
  const render = props =>
    renderMarkup(
      <PartialDownload
        successCount={2}
        fileLabel='PDFs'
        zipError=''
        {...props}
      />
    )

  test('offers the files that worked and locks while the ZIP builds', () => {
    const ready = render({ isZipping: false })
    expect(ready).toContain('Download ZIP (2 PDFs)')
    expect(ready).not.toContain('disabled=""')

    const building = render({ isZipping: true })
    expect(building).toContain('Creating ZIP…')
    expect(building).toContain('disabled=""')
  })

  test('hides the download when every file failed', () => {
    expect(render({ successCount: 0 })).toBe('')
  })

  test('announces a failed ZIP', () => {
    const markup = render({ zipError: 'ZIP failed' })
    expect(markup).toContain('role="alert"')
    expect(markup).toContain('ZIP failed')
    expect(markup).toContain('Download ZIP (2 PDFs)')
  })

  test('keeps the failure announced while the ZIP is retried', () => {
    expect(render({ zipError: 'ZIP failed', isZipping: true })).toContain(
      'role="alert"'
    )
  })
})

describe('HistoryPanel', () => {
  test('keeps the entries under a failed ZIP', () => {
    const markup = renderMarkup(
      <HistoryPanel title='History' entriesCount={1} zipError='ZIP failed'>
        <span>saved entry</span>
      </HistoryPanel>
    )
    expect(markup).toContain('role="alert"')
    expect(markup).toContain('saved entry')
  })
})
