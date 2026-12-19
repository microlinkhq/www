import { execFile, execFileSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { afterAll, describe, expect, test } from 'vitest'
import provider from '../../../scripts/fetch-data/providers/fetch-skills.js'

const {
  createFrontmatter,
  getSkillDates,
  getSkills,
  parseFrontmatter,
  upsertSkillsRepository
} = provider

const roots = []
const remember = dir => {
  roots.push(dir)
  return dir
}

afterAll(() => {
  for (const root of roots) rmSync(root, { recursive: true, force: true })
})

const execFileAsync = promisify(execFile)
const skillsProviderPath = path.resolve(
  __dirname,
  '../../../scripts/fetch-data/providers/fetch-skills.js'
)

const git = (repoDir, args, env = {}) =>
  execFileSync('git', ['-C', repoDir, ...args], {
    env: { ...process.env, ...env }
  })

const fileUrl = dir => `file://${dir}`

const upsertInChild = (repoDir, origin) =>
  execFileAsync(process.execPath, [
    '-e',
    `require(${JSON.stringify(
      skillsProviderPath
    )}).upsertSkillsRepository(process.argv[1], process.argv[2])`,
    repoDir,
    fileUrl(origin)
  ])

const upsertLockDir = repoDir => `${repoDir}.upsert-lock`

const writeUpsertLock = (repoDir, pid) => {
  const lockDir = upsertLockDir(repoDir)
  mkdirSync(lockDir)
  if (pid !== undefined) writeFileSync(path.join(lockDir, 'pid'), String(pid))
}

const withGlobalGitConfig = async (contents, run) => {
  const configDir = remember(
    mkdtempSync(path.join(tmpdir(), 'skills-gitconfig-'))
  )
  const configPath = path.join(configDir, 'gitconfig')
  writeFileSync(configPath, contents)
  const previous = process.env.GIT_CONFIG_GLOBAL
  process.env.GIT_CONFIG_GLOBAL = configPath
  try {
    await run()
  } finally {
    if (previous === undefined) delete process.env.GIT_CONFIG_GLOBAL
    else process.env.GIT_CONFIG_GLOBAL = previous
  }
}

const goOffline = repoDir =>
  git(repoDir, ['remote', 'set-url', 'origin', fileUrl('/nonexistent')])

const commitAll = (repoDir, message, date) => {
  git(repoDir, ['add', '-A'])
  git(
    repoDir,
    [
      '-c',
      'user.name=test',
      '-c',
      'user.email=test@test',
      'commit',
      '-q',
      '-m',
      message
    ],
    { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }
  )
}

const createOrigin = () => {
  const repoDir = remember(mkdtempSync(path.join(tmpdir(), 'skills-origin-')))
  git(repoDir, ['init', '-q', '-b', 'master'])
  git(repoDir, ['config', 'uploadpack.allowFilter', 'true'])
  return repoDir
}

const addSkill = (repoDir, slug, body, date) => {
  mkdirSync(path.join(repoDir, slug), { recursive: true })
  writeFileSync(path.join(repoDir, slug, 'SKILL.md'), body)
  commitAll(repoDir, slug, date)
}

const FIRST = '2026-02-11T00:09:03+01:00'
const SECOND = '2026-05-26T15:26:42+02:00'
const FIRST_ISO = '2026-02-10T23:09:03.000Z'
const SECOND_ISO = '2026-05-26T13:26:42.000Z'

const createSkillsRepo = commits => {
  const repoDir = createOrigin()
  for (const { slug, body, date } of commits) {
    addSkill(repoDir, slug, body, date)
  }
  return repoDir
}

const renameSkill = (repoDir, from, to, date, body) => {
  mkdirSync(path.join(repoDir, to))
  git(repoDir, ['mv', path.join(from, 'SKILL.md'), path.join(to, 'SKILL.md')])
  if (body !== undefined) {
    writeFileSync(path.join(repoDir, to, 'SKILL.md'), body)
  }
  commitAll(repoDir, 'rename', date)
}

const SIMILAR_BODY = Array.from({ length: 20 }, (_, i) => `line ${i}\n`).join(
  ''
)

const isShallow = repoDir =>
  git(repoDir, ['rev-parse', '--is-shallow-repository']).toString().trim() ===
  'true'

const cloneDestination = () =>
  path.join(remember(mkdtempSync(path.join(tmpdir(), 'skills-clone-'))), 'repo')

const createRenamedOrigin = () => {
  const origin = createOrigin()
  addSkill(origin, 'oldname', SIMILAR_BODY, FIRST)
  renameSkill(origin, 'oldname', 'optimo', SECOND, `${SIMILAR_BODY}edited\n`)
  return origin
}

const cloneBlobless = origin => {
  const repoDir = cloneDestination()
  execFileSync('git', [
    'clone',
    '-q',
    '--filter=blob:none',
    '--no-checkout',
    fileUrl(origin),
    repoDir
  ])
  return repoDir
}

describe('getSkillDates', () => {
  const repoDir = createSkillsRepo([
    { slug: 'optimo', body: 'v1', date: FIRST },
    { slug: 'optimo', body: 'v2', date: SECOND },
    { slug: 'difftool', body: 'v1', date: '2026-10-27T17:38:42+01:00' }
  ])

  test('dates a skill by the first and last commit touching its SKILL.md', async () => {
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test('ignores commits to other skills', async () => {
    expect(await getSkillDates('difftool', repoDir)).toEqual({
      date: '2026-10-27T16:38:42.000Z',
      modified: '2026-10-27T16:38:42.000Z'
    })
  })

  test('returns no dates for a skill without history', async () => {
    expect(await getSkillDates('missing', repoDir)).toEqual({})
  })

  test('is independent of when the build runs', async () => {
    const first = await getSkillDates('optimo', repoDir)
    const second = await getSkillDates('optimo', repoDir)
    expect(second).toEqual(first)
    expect(new Date(first.modified).getTime()).toBeLessThan(Date.now() - 1000)
  })

  test('follows a renamed skill file back to its first commit', async () => {
    const repoDir = createOrigin()
    addSkill(repoDir, 'oldname', 'same body\n', FIRST)
    renameSkill(repoDir, 'oldname', 'optimo', SECOND)

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })
})

describe('createFrontmatter', () => {
  test('writes the history dates and omits them when absent', () => {
    const dated = createFrontmatter({
      title: 'Optimo',
      description: 'Usage',
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
    expect(dated).toContain(`date: ${JSON.stringify(FIRST_ISO)}`)
    expect(dated).toContain(`modified: ${JSON.stringify(SECOND_ISO)}`)

    const undated = createFrontmatter({
      title: 'Optimo',
      description: 'Usage'
    })
    expect(undated).not.toContain('date:')
    expect(undated).not.toContain('modified:')
  })
})

const skillSource = frontmatter => `---\n${frontmatter}\n---\n\n# Body\n`

const parseOne = async frontmatter => {
  const repoDir = createSkillsRepo([
    { slug: 'sample', body: skillSource(frontmatter), date: FIRST }
  ])
  const [skill] = await getSkills(repoDir)
  return skill
}

describe('parseFrontmatter', () => {
  test('reads only key: value lines when the frontmatter is not YAML', () => {
    expect(
      parseFrontmatter(
        skillSource("name : sample\ndescription: 'a: b'c\norphan line")
      ).meta
    ).toEqual({ name: 'sample', description: "a: b'c" })
  })
})

describe('getSkills frontmatter', () => {
  test('joins a folded block description into one line', async () => {
    const skill = await parseOne(
      [
        'name: loop-review',
        'description: >-',
        '  Drives each pull request it is given to an empty code review',
        '  and an empty simplification.'
      ].join('\n')
    )
    expect(skill.name).toBe('loop-review')
    expect(skill.description).toBe(
      'Drives each pull request it is given to an empty code review and an empty simplification.'
    )
  })

  test('keeps a literal block description verbatim', async () => {
    const skill = await parseOne(
      [
        'name: sample',
        'description: |',
        '  First line.',
        '  Second line.'
      ].join('\n')
    )
    expect(skill.description).toBe('First line.\nSecond line.\n')
  })

  test('reads a quoted description that contains a colon', async () => {
    const skill = await parseOne(
      'name: sample\ndescription: "Usage: one call, no setup"'
    )
    expect(skill.description).toBe('Usage: one call, no setup')
  })

  test('reads an unquoted description that contains a colon', async () => {
    const skill = await parseOne(
      "name: 'sample'\ndescription: Usage: one call, no setup\norphan line"
    )
    expect(skill.name).toBe('sample')
    expect(skill.description).toBe('Usage: one call, no setup')
  })

  test('reads an empty frontmatter as no metadata', async () => {
    const skill = await parseOne('')
    expect(skill.name).toBe('sample')
  })

  test('reads a plain single-line description', async () => {
    const skill = await parseOne('name: sample\ndescription: Visual diffs.')
    expect(skill.description).toBe('Visual diffs.')
    expect(skill.markdown).toBe('# Body')
  })

  test('falls back to the default description when none is given', async () => {
    const skill = await parseOne('name: sample')
    expect(skill.description).toBe(
      'Usage guide and implementation patterns for sample.'
    )
  })
})

describe('getSkills summary', () => {
  test('keeps metadata.summary as the meta description', async () => {
    const skill = await parseOne(
      [
        'name: sample',
        'description: Long description.',
        'metadata:',
        '  summary: Find pages stuck on page two and link to them from pages that rank.'
      ].join('\n')
    )
    expect(skill.metaDescription).toBe(
      'Find pages stuck on page two and link to them from pages that rank.'
    )
    expect(skill.description).toBe('Long description.')
  })

  test('joins a multi-line summary into one trimmed line', async () => {
    const skill = await parseOne(
      [
        'name: sample',
        'metadata:',
        '  summary: |',
        '    Find pages stuck on page two',
        '    and link to them.'
      ].join('\n')
    )
    expect(skill.metaDescription).toBe(
      'Find pages stuck on page two and link to them.'
    )
  })

  test.each([
    ['no metadata', 'name: sample'],
    ['metadata without a summary', 'name: sample\nmetadata:\n  author: x'],
    ['an empty summary', "name: sample\nmetadata:\n  summary: ''"],
    ['a blank summary', "name: sample\nmetadata:\n  summary: '   '"],
    ['a null summary', 'name: sample\nmetadata:\n  summary:'],
    ['a number summary', 'name: sample\nmetadata:\n  summary: 42'],
    ['a list summary', 'name: sample\nmetadata:\n  summary: [a, b]'],
    ['a scalar metadata', 'name: sample\nmetadata: summary']
  ])('ignores %s', async (_, frontmatter) => {
    const skill = await parseOne(frontmatter)
    expect(skill).not.toHaveProperty('metaDescription')
  })

  test('writes the summary into the skill page frontmatter', () => {
    const metaDescription = 'Find pages: stuck on page two.'
    expect(
      createFrontmatter({
        title: 'Sample',
        description: 'Usage',
        metaDescription
      })
    ).toContain(`metaDescription: ${JSON.stringify(metaDescription)}`)
    expect(
      createFrontmatter({ title: 'Sample', description: 'Usage' })
    ).not.toContain('metaDescription')
  })
})

describe('getSkills', () => {
  test('skips a directory with no SKILL.md', async () => {
    const repoDir = createOrigin()
    addSkill(repoDir, 'optimo', 'v1', FIRST)
    mkdirSync(path.join(repoDir, 'notes'))

    const skills = await getSkills(repoDir)
    expect(skills).toEqual([
      expect.objectContaining({
        slug: 'optimo',
        date: FIRST_ISO,
        modified: FIRST_ISO
      })
    ])
  })

  test('fails the fetch when a skill date lookup fails', async () => {
    const repoDir = remember(mkdtempSync(path.join(tmpdir(), 'skills-repo-')))
    mkdirSync(path.join(repoDir, 'optimo'))
    writeFileSync(path.join(repoDir, 'optimo', 'SKILL.md'), 'hello')

    await expect(getSkills(repoDir)).rejects.toThrow(/not a git repository/)
  })

  test('does not treat a missing git binary as a missing skill', async () => {
    const repoDir = createOrigin()
    addSkill(repoDir, 'optimo', 'v1', FIRST)
    const pathEnv = process.env.PATH
    process.env.PATH = ''
    try {
      await expect(getSkills(repoDir)).rejects.toThrow()
    } finally {
      process.env.PATH = pathEnv
    }
  })
})

describe('upsertSkillsRepository', () => {
  test('clones a full history that answers renames offline', async () => {
    const origin = createRenamedOrigin()
    const repoDir = cloneDestination()

    await upsertSkillsRepository(repoDir, fileUrl(origin))
    goOffline(repoDir)

    expect(isShallow(repoDir)).toBe(false)
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test('fast-forwards an existing clone without unshallowing it', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    await upsertSkillsRepository(repoDir, fileUrl(origin))
    git(repoDir, ['config', 'review.marker', 'keep'])
    addSkill(origin, 'optimo', 'v2', SECOND)

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(
      git(repoDir, ['config', '--get', 'review.marker']).toString().trim()
    ).toBe('keep')
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test('keeps a full clone whose promisor flag is false', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    await upsertSkillsRepository(repoDir, fileUrl(origin))
    git(repoDir, ['config', 'remote.origin.promisor', 'false'])
    git(repoDir, ['config', 'review.marker', 'keep'])
    addSkill(origin, 'optimo', 'v2', SECOND)

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(
      git(repoDir, ['config', '--get', 'review.marker']).toString().trim()
    ).toBe('keep')
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test('refuses to merge a diverged cached clone', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    await upsertSkillsRepository(repoDir, fileUrl(origin))
    git(repoDir, ['config', 'pull.rebase', 'false'])
    git(repoDir, ['config', 'pull.ff', 'true'])
    writeFileSync(path.join(repoDir, 'local.txt'), 'local\n')
    commitAll(repoDir, 'local', SECOND)
    const localHead = git(repoDir, ['rev-parse', 'HEAD']).toString().trim()
    addSkill(origin, 'optimo', 'v2', SECOND)

    await expect(
      upsertSkillsRepository(repoDir, fileUrl(origin))
    ).rejects.toThrow()
    expect(git(repoDir, ['rev-parse', 'HEAD']).toString().trim()).toBe(
      localHead
    )
  })

  test('replaces a cached blobless clone so history reads stay offline', async () => {
    const origin = createRenamedOrigin()
    const repoDir = cloneBlobless(origin)
    goOffline(repoDir)
    await expect(getSkillDates('optimo', repoDir)).rejects.toThrow()
    git(repoDir, ['remote', 'set-url', 'origin', fileUrl(origin)])

    await upsertSkillsRepository(repoDir, fileUrl(origin))
    goOffline(repoDir)

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test.each(['yes', 'on', '1', 'TRUE'])(
    'replaces a cached blobless clone whose promisor flag is %s',
    async spelling => {
      const origin = createRenamedOrigin()
      const repoDir = cloneBlobless(origin)
      git(repoDir, ['config', 'remote.origin.promisor', spelling])
      git(repoDir, ['config', 'review.marker', 'keep'])

      await upsertSkillsRepository(repoDir, fileUrl(origin))
      goOffline(repoDir)

      expect(() => git(repoDir, ['config', '--get', 'review.marker'])).toThrow()
      expect(await getSkillDates('optimo', repoDir)).toEqual({
        date: FIRST_ISO,
        modified: SECOND_ISO
      })
    }
  )

  test('replaces a partial clone whose promisor config was removed', async () => {
    const origin = createRenamedOrigin()
    const repoDir = cloneBlobless(origin)
    git(repoDir, ['config', '--unset', 'remote.origin.promisor'])
    git(repoDir, ['config', '--unset', 'remote.origin.partialclonefilter'])
    git(repoDir, ['config', 'review.marker', 'keep'])
    goOffline(repoDir)
    await expect(getSkillDates('optimo', repoDir)).rejects.toThrow()
    git(repoDir, ['remote', 'set-url', 'origin', fileUrl(origin)])

    await upsertSkillsRepository(repoDir, fileUrl(origin))
    goOffline(repoDir)

    expect(() => git(repoDir, ['config', '--get', 'review.marker'])).toThrow()
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test('replaces a full clone that only has a partial clone filter', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    await upsertSkillsRepository(repoDir, fileUrl(origin))
    git(repoDir, ['config', 'remote.origin.partialclonefilter', 'blob:none'])
    git(repoDir, ['config', 'review.marker', 'keep'])

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(() => git(repoDir, ['config', '--get', 'review.marker'])).toThrow()
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: FIRST_ISO
    })
  })

  test('keeps a full clone whose pack directory is missing', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    await upsertSkillsRepository(repoDir, fileUrl(origin))
    rmSync(path.join(repoDir, '.git', 'objects', 'pack'), {
      recursive: true,
      force: true
    })
    git(repoDir, ['config', 'review.marker', 'keep'])

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(
      git(repoDir, ['config', '--get', 'review.marker']).toString().trim()
    ).toBe('keep')
  })

  test('replaces a cached clone that still has a partial clone filter', async () => {
    const origin = createRenamedOrigin()
    const repoDir = cloneBlobless(origin)
    git(repoDir, ['config', '--unset', 'remote.origin.promisor'])
    git(repoDir, ['config', 'review.marker', 'keep'])

    await upsertSkillsRepository(repoDir, fileUrl(origin))
    goOffline(repoDir)

    expect(() => git(repoDir, ['config', '--get', 'review.marker'])).toThrow()
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test('fails the upsert when git config cannot be read', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    await upsertSkillsRepository(repoDir, fileUrl(origin))
    git(repoDir, ['config', 'remote.origin.promisor', 'maybe'])

    await expect(
      upsertSkillsRepository(repoDir, fileUrl(origin))
    ).rejects.toThrow(/config --local --bool --get-regexp/)
  })

  test('keeps a full clone when global gitconfig marks origin as promisor', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    await upsertSkillsRepository(repoDir, fileUrl(origin))
    git(repoDir, ['config', 'review.marker', 'keep'])
    addSkill(origin, 'optimo', 'v2', SECOND)

    await withGlobalGitConfig('[remote "origin"]\n\tpromisor = true\n', () =>
      upsertSkillsRepository(repoDir, fileUrl(origin))
    )

    expect(
      git(repoDir, ['config', '--get', 'review.marker']).toString().trim()
    ).toBe('keep')
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test('keeps a full clone when global gitconfig sets a partial clone filter', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    await upsertSkillsRepository(repoDir, fileUrl(origin))
    git(repoDir, ['config', 'review.marker', 'keep'])
    addSkill(origin, 'optimo', 'v2', SECOND)

    await withGlobalGitConfig(
      '[remote "origin"]\n\tpartialclonefilter = blob:none\n',
      () => upsertSkillsRepository(repoDir, fileUrl(origin))
    )

    expect(
      git(repoDir, ['config', '--get', 'review.marker']).toString().trim()
    ).toBe('keep')
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test.each([
    ['promisor', 'remote.upstream.partialclonefilter'],
    ['partialclonefilter', 'remote.upstream.promisor']
  ])(
    'replaces a partial clone whose remote is not origin and only %s remains',
    async (_kept, removedKey) => {
      const origin = createRenamedOrigin()
      const repoDir = cloneBlobless(origin)
      git(repoDir, ['remote', 'rename', 'origin', 'upstream'])
      git(repoDir, ['config', '--unset', removedKey])
      const packDir = path.join(repoDir, '.git', 'objects', 'pack')
      for (const name of readdirSync(packDir)) {
        if (name.endsWith('.promisor')) rmSync(path.join(packDir, name))
      }
      git(repoDir, ['config', 'review.marker', 'keep'])
      git(repoDir, ['remote', 'set-url', 'upstream', fileUrl('/nonexistent')])
      await expect(getSkillDates('optimo', repoDir)).rejects.toThrow()
      git(repoDir, ['remote', 'set-url', 'upstream', fileUrl(origin)])
      try {
        git(repoDir, ['config', '--unset', removedKey])
      } catch (error) {
        if (error.status !== 5) throw error
      }
      for (const name of readdirSync(packDir)) {
        if (name.endsWith('.promisor')) rmSync(path.join(packDir, name))
      }

      await upsertSkillsRepository(repoDir, fileUrl(origin))
      goOffline(repoDir)

      expect(() => git(repoDir, ['config', '--get', 'review.marker'])).toThrow()
      expect(await getSkillDates('optimo', repoDir)).toEqual({
        date: FIRST_ISO,
        modified: SECOND_ISO
      })
    }
  )

  test('lets two overlapping upserts finish on the same clone', async () => {
    const origin = createRenamedOrigin()
    const repoDir = cloneBlobless(origin)

    await Promise.all([
      upsertSkillsRepository(repoDir, fileUrl(origin)),
      upsertSkillsRepository(repoDir, fileUrl(origin))
    ])
    goOffline(repoDir)

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test('lets two processes finish upserting the same clone', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()

    await Promise.all([
      upsertInChild(repoDir, origin),
      upsertInChild(repoDir, origin)
    ])

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: FIRST_ISO
    })
    expect(statSync(upsertLockDir(repoDir), { throwIfNoEntry: false })).toBe(
      undefined
    )
  })

  test('replaces a stale upsert lock left by a dead process', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    writeUpsertLock(repoDir, 999999)

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: FIRST_ISO
    })
    expect(statSync(upsertLockDir(repoDir), { throwIfNoEntry: false })).toBe(
      undefined
    )
  })

  test('steals an upsert lock whose pid is not a live process id', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    writeUpsertLock(repoDir, 'nope')

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: FIRST_ISO
    })
  })

  test('steals an upsert lock whose pid is zero', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    writeUpsertLock(repoDir, 0)

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: FIRST_ISO
    })
  })

  test('waits while an upsert lock is owned by pid 1', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    writeUpsertLock(repoDir, 1)

    const pending = upsertSkillsRepository(repoDir, fileUrl(origin))
    await new Promise(resolve => setTimeout(resolve, 200))
    expect(
      statSync(path.join(repoDir, '.git'), { throwIfNoEntry: false })
    ).toBe(undefined)
    rmSync(upsertLockDir(repoDir), { recursive: true, force: true })
    await pending

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: FIRST_ISO
    })
  })

  test('waits while an upsert lock has no pid yet', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    writeUpsertLock(repoDir)

    const pending = upsertSkillsRepository(repoDir, fileUrl(origin))
    await new Promise(resolve => setTimeout(resolve, 200))
    expect(
      statSync(path.join(repoDir, '.git'), { throwIfNoEntry: false })
    ).toBe(undefined)
    rmSync(upsertLockDir(repoDir), { recursive: true, force: true })
    await pending

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: FIRST_ISO
    })
  })

  test('steals an upsert lock with no pid after the timeout', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    writeUpsertLock(repoDir)
    const stale = new Date(Date.now() - 31000)
    utimesSync(upsertLockDir(repoDir), stale, stale)

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: FIRST_ISO
    })
  })

  test('fails when a live process holds the upsert lock past the timeout', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()
    writeUpsertLock(repoDir, process.pid)

    await expect(
      upsertSkillsRepository(repoDir, fileUrl(origin))
    ).rejects.toMatchObject({ code: 'EEXIST' })
  }, 40000)

  test('retries the upsert when the lock disappears while waiting', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)

    for (let round = 0; round < 16; round++) {
      const repoDir = cloneDestination()
      writeUpsertLock(repoDir, process.pid)

      const pending = upsertSkillsRepository(repoDir, fileUrl(origin))
      await new Promise(resolve => setTimeout(resolve, 80))
      rmSync(upsertLockDir(repoDir), { recursive: true, force: true })
      await pending

      expect(await getSkillDates('optimo', repoDir)).toEqual({
        date: FIRST_ISO,
        modified: FIRST_ISO
      })
    }
  })

  test('finishes the upsert when the lock pid file disappears', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    writeFileSync(path.join(origin, 'payload.bin'), 'x'.repeat(8 * 1024 * 1024))
    commitAll(origin, 'payload', FIRST)
    const repoDir = cloneDestination()
    const pending = upsertSkillsRepository(repoDir, fileUrl(origin))
    const pidPath = path.join(upsertLockDir(repoDir), 'pid')
    const started = Date.now()
    while (!statSync(pidPath, { throwIfNoEntry: false })) {
      if (Date.now() - started > 5000) {
        throw new Error('upsert lock pid missing')
      }
      await new Promise(resolve => setTimeout(resolve, 10))
    }
    rmSync(pidPath)

    await pending

    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: FIRST_ISO
    })
    rmSync(upsertLockDir(repoDir), { recursive: true, force: true })
  })

  test('releases the upsert lock after a successful clone', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    const repoDir = cloneDestination()

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(statSync(upsertLockDir(repoDir), { throwIfNoEntry: false })).toBe(
      undefined
    )
  })

  test('ignores the upsert lock directory', () => {
    expect(() =>
      execFileSync('git', [
        'check-ignore',
        '-q',
        'data/skills-repo.upsert-lock'
      ])
    ).not.toThrow()
  })

  test.each(['true', 'yes'])(
    'replaces a clone whose promisor flag is %s even without a partial clone filter',
    async spelling => {
      const origin = createOrigin()
      addSkill(origin, 'optimo', 'v1', FIRST)
      const repoDir = cloneDestination()
      await upsertSkillsRepository(repoDir, fileUrl(origin))
      git(repoDir, ['config', 'remote.origin.promisor', spelling])
      git(repoDir, ['config', 'review.marker', 'keep'])

      await upsertSkillsRepository(repoDir, fileUrl(origin))

      expect(() => git(repoDir, ['config', '--get', 'review.marker'])).toThrow()
      expect(await getSkillDates('optimo', repoDir)).toEqual({
        date: FIRST_ISO,
        modified: FIRST_ISO
      })
    }
  )

  test('replaces a worktree checkout with a full clone', async () => {
    const origin = createRenamedOrigin()
    const source = cloneDestination()
    await upsertSkillsRepository(source, fileUrl(origin))
    const repoDir = cloneDestination()
    git(source, ['worktree', 'add', '-q', repoDir, 'HEAD'])
    expect(statSync(path.join(repoDir, '.git')).isDirectory()).toBe(false)

    await upsertSkillsRepository(repoDir, fileUrl(origin))
    goOffline(repoDir)

    expect(statSync(path.join(repoDir, '.git')).isDirectory()).toBe(true)
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })

  test('unshallows a cached shallow clone before reading history', async () => {
    const origin = createOrigin()
    addSkill(origin, 'optimo', 'v1', FIRST)
    addSkill(origin, 'optimo', 'v2', SECOND)
    const repoDir = cloneDestination()
    execFileSync('git', [
      'clone',
      '-q',
      '--depth',
      '1',
      fileUrl(origin),
      repoDir
    ])
    expect(isShallow(repoDir)).toBe(true)

    await upsertSkillsRepository(repoDir, fileUrl(origin))

    expect(isShallow(repoDir)).toBe(false)
    expect(await getSkillDates('optimo', repoDir)).toEqual({
      date: FIRST_ISO,
      modified: SECOND_ISO
    })
  })
})
