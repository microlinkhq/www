'use strict'

const { execFile } = require('node:child_process')
const { existsSync, statSync } = require('node:fs')
const {
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  writeFile
} = require('node:fs/promises')
const path = require('node:path')
const { setTimeout: delay } = require('node:timers/promises')
const { promisify } = require('node:util')
const jsonFuture = require('json-future')
const YAML = require('yaml')

const run = promisify(execFile)

const SKILLS_REPO_URL = 'https://github.com/microlinkhq/skills.git'
const SKILLS_REPO_DIR = path.resolve(__dirname, '../../../data/skills-repo')
const SKILLS_CONTENT_DIR = path.resolve(
  __dirname,
  '../../../data/skills-content'
)
const SKILLS_DATA_PATH = path.resolve(__dirname, '../../../data/skills.json')
const SKILL_REPO_BLOB_URL = 'https://github.com/microlinkhq/skills/blob/master'

const SKILL_FRONTMATTER_DEFAULTS = {
  browserless: {
    website: 'https://browserless.js.org/',
    githubUrl: 'https://github.com/microlinkhq/browserless'
  },
  metascraper: {
    website: 'https://metascraper.js.org/',
    githubUrl: 'https://github.com/microlinkhq/metascraper'
  },
  keyvhq: {
    website: 'https://keyvhq.js.org/',
    githubUrl: 'https://github.com/microlinkhq/keyvhq'
  },
  'microlink-api': {
    website: 'https://microlink.io/docs/api/getting-started/overview'
  },
  optimo: {
    githubUrl: 'https://github.com/microlinkhq/optimo'
  },
  'html-get': {
    githubUrl: 'https://github.com/microlinkhq/html-get'
  },
  unavatar: {
    website: 'https://unavatar.io/',
    githubUrl: 'https://github.com/microlinkhq/unavatar'
  }
}

const FRONTMATTER_REGEX = /^---\n([\s\S]*?)\n---\n?/

const unquote = value => value.replace(/^['"]|['"]$/g, '')

const parseFlatMeta = source =>
  source.split('\n').reduce((meta, line) => {
    const separator = line.indexOf(':')
    if (separator === -1) return meta
    meta[line.slice(0, separator).trim()] = unquote(
      line.slice(separator + 1).trim()
    )
    return meta
  }, {})

const parseMeta = source => {
  try {
    return YAML.parse(source)
  } catch {
    return parseFlatMeta(source)
  }
}

const getMetaDescription = metadata => {
  const summary = metadata?.summary
  if (typeof summary !== 'string') return undefined
  return summary.replace(/\s+/g, ' ').trim()
}

const getSkillUrl = slug => `${SKILL_REPO_BLOB_URL}/${slug}/SKILL.md`

const parseFrontmatter = input => {
  const match = input.match(FRONTMATTER_REGEX)

  if (!match) {
    return {
      meta: {},
      body: input.trim()
    }
  }

  return {
    meta: parseMeta(match[1]),
    body: input.slice(match[0].length).trim()
  }
}

const createFrontmatter = ({
  title,
  description,
  metaDescription,
  website,
  githubUrl,
  skillUrl,
  date,
  modified
}) => {
  const values = [
    ['title', title],
    ['description', description],
    ['metaDescription', metaDescription],
    ['website', website],
    ['githubUrl', githubUrl],
    ['skillUrl', skillUrl],
    ['date', date],
    ['modified', modified]
  ].filter(([, value]) => value)

  return `---
${values.map(([key, value]) => `${key}: ${JSON.stringify(value)}`).join('\n')}
---
`
}

const gitIn = (repoDir, ...args) => run('git', ['-C', repoDir, ...args])

const isShallowRepository = async repoDir => {
  const { stdout } = await gitIn(
    repoDir,
    'rev-parse',
    '--is-shallow-repository'
  )
  return stdout.trim() === 'true'
}

const GIT_CONFIG_KEY_UNSET = 1
const PROMISOR_PACK_SUFFIX = '.promisor'
const UPSERT_LOCK_SUFFIX = '.upsert-lock'
const UPSERT_LOCK_RETRY_MS = 25
const UPSERT_LOCK_TIMEOUT_MS = 30000
const UPSERT_LOCK_PID_FILE = 'pid'
const UPSERT_LOCK_TOKEN_FILE = 'token'

const readGitConfig = async (repoDir, key, flags = []) => {
  try {
    const { stdout } = await gitIn(repoDir, 'config', ...flags, '--get', key)
    return stdout.trim()
  } catch (error) {
    if (error.code === GIT_CONFIG_KEY_UNSET) return
    throw error
  }
}

const hasPromisorPack = async repoDir => {
  const packDir = path.join(repoDir, '.git', 'objects', 'pack')
  if (!existsSync(packDir)) return false
  const names = await readdir(packDir)
  return names.some(name => name.endsWith(PROMISOR_PACK_SUFFIX))
}

const isPartialClone = async repoDir => {
  if (await hasPromisorPack(repoDir)) return true
  const promisor = await readGitConfig(repoDir, 'remote.origin.promisor', [
    '--bool'
  ])
  if (promisor === 'true') return true
  const filter = await readGitConfig(
    repoDir,
    'remote.origin.partialclonefilter'
  )
  return filter !== undefined
}

const hasGitDirectory = repoDir => {
  const gitPath = path.join(repoDir, '.git')
  return existsSync(gitPath) && statSync(gitPath).isDirectory()
}

const hasReusableClone = async repoDir =>
  hasGitDirectory(repoDir) && !(await isPartialClone(repoDir))

const readLockFile = async (lockDir, name) => {
  try {
    return await readFile(path.join(lockDir, name), 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return
    throw error
  }
}

const readLockPid = lockDir => readLockFile(lockDir, UPSERT_LOCK_PID_FILE)

const readLockToken = lockDir => readLockFile(lockDir, UPSERT_LOCK_TOKEN_FILE)

const lockPidIsBlank = pidText => pidText === undefined || pidText.trim() === ''

const lockHasPid = async lockDir => !lockPidIsBlank(await readLockPid(lockDir))

const lockOwnerIsAlive = async lockDir => {
  const pidText = await readLockPid(lockDir)
  if (lockPidIsBlank(pidText)) return true
  const pid = Number(pidText.trim())
  if (!Number.isInteger(pid) || pid <= 0) return false
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    if (error.code === 'ESRCH') return false
    if (error.code === 'EPERM') return true
    throw error
  }
}

const moveLockFile = async (fromDir, toDir, name) => {
  try {
    await rename(path.join(fromDir, name), path.join(toDir, name))
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

const restoreUpsertLock = async (tomb, lockDir) => {
  try {
    await mkdir(lockDir)
  } catch (error) {
    if (error.code === 'EEXIST') return
    throw error
  }
  await moveLockFile(tomb, lockDir, UPSERT_LOCK_PID_FILE)
  await moveLockFile(tomb, lockDir, UPSERT_LOCK_TOKEN_FILE)
  await rm(tomb, { recursive: true, force: true })
}

const renameLockAside = async (lockDir, kind) => {
  const tomb = `${lockDir}.${kind}-${
    process.pid
  }-${Date.now()}-${Math.random()}`
  try {
    await rename(lockDir, tomb)
    return tomb
  } catch (error) {
    if (error.code === 'ENOENT') return
    throw error
  }
}

const stealUpsertLock = async (lockDir, observedPid) => {
  if ((await readLockPid(lockDir)) !== observedPid) return
  const tomb = await renameLockAside(lockDir, 'stale')
  if (tomb === undefined) return
  const stolenPid = await readLockPid(tomb)
  const observedBlank = lockPidIsBlank(observedPid)
  const stolenBlank = lockPidIsBlank(stolenPid)
  const sameDeadOwner =
    !observedBlank &&
    stolenPid === observedPid &&
    !(await lockOwnerIsAlive(tomb))
  const unowned = stolenBlank && (await readLockToken(tomb)) === undefined
  if ((observedBlank && stolenBlank) || sameDeadOwner || unowned) {
    await rm(tomb, { recursive: true, force: true })
    return
  }
  await restoreUpsertLock(tomb, lockDir)
}

const releaseUpsertLock = async (lockDir, token) => {
  const tomb = await renameLockAside(lockDir, 'release')
  if (tomb === undefined) return
  if ((await readLockToken(tomb)) === token) {
    await rm(tomb, { recursive: true, force: true })
    return
  }
  if (
    lockPidIsBlank(await readLockPid(tomb)) &&
    (await readLockToken(tomb)) === undefined
  ) {
    await rm(tomb, { recursive: true, force: true })
    return
  }
  await restoreUpsertLock(tomb, lockDir)
}

const writeUpsertLockOwner = async (lockDir, token) => {
  await writeFile(path.join(lockDir, UPSERT_LOCK_TOKEN_FILE), token, {
    flag: 'wx'
  })
  await writeFile(
    path.join(lockDir, UPSERT_LOCK_PID_FILE),
    String(process.pid),
    {
      flag: 'wx'
    }
  )
}

const reclaimUpsertLock = async (lockDir, token) => {
  if ((await readLockToken(lockDir)) !== token) return false
  if (!(await lockHasPid(lockDir))) {
    try {
      await writeFile(
        path.join(lockDir, UPSERT_LOCK_PID_FILE),
        String(process.pid),
        { flag: 'wx' }
      )
    } catch (error) {
      if (error.code !== 'EEXIST' && error.code !== 'ENOENT') throw error
    }
  }
  return (await readLockToken(lockDir)) === token
}

const acquireUpsertLock = async repoDir => {
  const lockDir = `${repoDir}${UPSERT_LOCK_SUFFIX}`
  await mkdir(path.dirname(repoDir), { recursive: true })
  const token = `${process.pid}-${Date.now()}-${Math.random()}`
  let watchedPid
  let watchedSince = Date.now()
  for (;;) {
    if (await reclaimUpsertLock(lockDir, token)) return { lockDir, token }
    try {
      await mkdir(lockDir)
      try {
        await writeUpsertLockOwner(lockDir, token)
      } catch (error) {
        if (
          error.code === 'ENOENT' ||
          error.code === 'EINVAL' ||
          error.code === 'EEXIST'
        ) {
          continue
        }
        throw error
      }
      if (await reclaimUpsertLock(lockDir, token)) return { lockDir, token }
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
      const observedPid = await readLockPid(lockDir)
      if (observedPid !== watchedPid) {
        watchedPid = observedPid
        watchedSince = Date.now()
      }
      if (!(await lockOwnerIsAlive(lockDir))) {
        await stealUpsertLock(lockDir, observedPid)
        continue
      }
      if (Date.now() - watchedSince > UPSERT_LOCK_TIMEOUT_MS) {
        if (!(await lockHasPid(lockDir))) {
          await stealUpsertLock(lockDir, observedPid)
          continue
        }
        throw error
      }
      await delay(UPSERT_LOCK_RETRY_MS)
    }
  }
}

const upsertSkillsRepository = async (
  repoDir = SKILLS_REPO_DIR,
  repoUrl = SKILLS_REPO_URL
) => {
  for (;;) {
    const { lockDir, token } = await acquireUpsertLock(repoDir)
    try {
      if ((await readLockToken(lockDir)) !== token) continue
      if (await hasReusableClone(repoDir)) {
        if (await isShallowRepository(repoDir)) {
          await gitIn(repoDir, 'fetch', '--unshallow')
        }
        await gitIn(repoDir, 'pull', '--ff-only')
        return
      }

      await rm(repoDir, { recursive: true, force: true })
      await mkdir(path.dirname(repoDir), { recursive: true })
      await run('git', ['clone', repoUrl, repoDir])
      return
    } finally {
      await releaseUpsertLock(lockDir, token)
    }
  }
}

const toIsoDate = value => new Date(value).toISOString()

const getSkillDates = async (slug, repoDir = SKILLS_REPO_DIR) => {
  const { stdout } = await gitIn(
    repoDir,
    'log',
    '--follow',
    '--format=%cI',
    '--',
    path.join(slug, 'SKILL.md')
  )
  const commitDates = stdout.split('\n').filter(Boolean)
  if (commitDates.length === 0) return {}
  return {
    date: toIsoDate(commitDates[commitDates.length - 1]),
    modified: toIsoDate(commitDates[0])
  }
}

const parseSkill = async (slug, repoDir = SKILLS_REPO_DIR) => {
  const filepath = path.join(repoDir, slug, 'SKILL.md')
  let source
  try {
    source = await readFile(filepath, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
  const { meta, body } = parseFrontmatter(source)
  const metadata = {
    ...SKILL_FRONTMATTER_DEFAULTS[slug],
    ...meta
  }

  const name = metadata.name || slug
  const description =
    metadata.description ||
    `Usage guide and implementation patterns for ${name}.`
  const githubUrl = metadata.githubUrl || metadata.github
  const metaDescription = getMetaDescription(meta?.metadata)

  return {
    ...(await getSkillDates(slug, repoDir)),
    slug,
    name,
    description,
    ...(metaDescription && { metaDescription }),
    website: metadata.website,
    githubUrl,
    skillUrl: getSkillUrl(slug),
    markdown: body
  }
}

const getSkills = async (repoDir = SKILLS_REPO_DIR) => {
  const entries = await readdir(repoDir, { withFileTypes: true })

  const skills = await Promise.all(
    entries
      .filter(
        entry =>
          entry.isDirectory() &&
          !entry.name.startsWith('.') &&
          entry.name !== 'README.md'
      )
      .map(entry => entry.name)
      .map(slug => parseSkill(slug, repoDir))
  )

  return skills
    .filter(Boolean)
    .sort((left, right) => left.name.localeCompare(right.name))
}

const writeSkillPages = async skills => {
  await mkdir(SKILLS_CONTENT_DIR, { recursive: true })

  const existingFiles = await readdir(SKILLS_CONTENT_DIR)
  const nextFiles = new Set()

  await Promise.all(
    skills.map(async skill => {
      const filename = `${skill.slug}.md`
      nextFiles.add(filename)

      const content = [
        createFrontmatter({
          title: skill.name,
          description: skill.description,
          metaDescription: skill.metaDescription,
          website: skill.website,
          githubUrl: skill.githubUrl,
          skillUrl: skill.skillUrl,
          date: skill.date,
          modified: skill.modified
        }),
        skill.markdown,
        ''
      ].join('\n')

      await writeFile(path.join(SKILLS_CONTENT_DIR, filename), content)
    })
  )

  await Promise.all(
    existingFiles
      .filter(filename => filename.endsWith('.md') && !nextFiles.has(filename))
      .map(filename => rm(path.join(SKILLS_CONTENT_DIR, filename)))
  )
}

module.exports = async () => {
  await upsertSkillsRepository()

  const skills = await getSkills()

  await writeSkillPages(skills)

  await jsonFuture.saveAsync(
    SKILLS_DATA_PATH,
    skills.map(({ markdown, ...skill }) => skill)
  )

  return skills
}

module.exports.getSkillDates = getSkillDates
module.exports.getSkills = getSkills
module.exports.createFrontmatter = createFrontmatter
module.exports.parseFrontmatter = parseFrontmatter
module.exports.upsertSkillsRepository = upsertSkillsRepository
module.exports.dist = [SKILLS_DATA_PATH, SKILLS_CONTENT_DIR, SKILLS_REPO_DIR]
