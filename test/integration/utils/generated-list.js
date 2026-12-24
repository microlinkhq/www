import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'

import { generatedList } from '../../utils/generated-list'

describe('generatedList', () => {
  let dir
  let data
  let snapshot

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'generated-list-'))
    data = path.join(dir, 'data.json')
    snapshot = path.join(dir, 'snapshot.json')
    fs.writeFileSync(snapshot, JSON.stringify(['kept', 'removed']))
  })

  afterEach(() => fs.rmSync(dir, { recursive: true, force: true }))

  test('reads the committed list when nothing was downloaded', () => {
    expect(generatedList({ data, key: 'name', snapshot })).toEqual({
      names: ['kept', 'removed'],
      source: snapshot,
      dropped: null
    })
  })

  test('prefers the download and reports committed names it dropped', () => {
    fs.writeFileSync(data, JSON.stringify([{ name: 'kept' }, { name: 'new' }]))

    expect(generatedList({ data, key: 'name', snapshot })).toEqual({
      names: ['kept', 'new'],
      source: data,
      dropped: ['removed']
    })
  })
})
