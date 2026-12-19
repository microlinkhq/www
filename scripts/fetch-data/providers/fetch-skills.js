'use strict'

const { execFile } = require('node:child_process')
const { existsSync, statSync } = require('node:fs')
const { mkdir, readdir, readFile, rm, writeFile } = require('node:fs/promises')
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
const REMOTE_PROMISOR_PATTERN = '^remote\\..*\\.promisor$'
const REMOTE_FILTER_PATTERN = '^remote\\..*\\.partialclonefilter$'
const UPSERT_LOCK_SUFFIX = '.upsert-lock'
const UPSERT_LOCK_PID_FILE = 'pid'
const UPSERT_LOCK_RETRY_MS = 25
const UPSERT_LOCK_TIMEOUT_MS = 30000

const readLocalGitConfigValues = async (repoDir, pattern, flags = []) => {
  try {
    const { stdout } = await gitIn(
      repoDir,
      'config',
      '--local',
      ...flags,
      '--get-regexp',
      pattern
    )
    return stdout
      .trim()
      .split('\n')
      .filter(Boolean)
      .map(line => {
        const separator = line.indexOf(' ')
        return separator === -1 ? '' : line.slice(separator + 1)
      })
  } catch (error) {
    if (error.code === GIT_CONFIG_KEY_UNSET) return []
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
  const promisors = await readLocalGitConfigValues(
    repoDir,
    REMOTE_PROMISOR_PATTERN,
    ['--bool']
  )
  if (promisors.includes('true')) return true
  const filters = await readLocalGitConfigValues(repoDir, REMOTE_FILTER_PATTERN)
  return filters.length > 0
}

const hasGitDirectory = repoDir => {
  const gitPath = path.join(repoDir, '.git')
  return existsSync(gitPath) && statSync(gitPath).isDirectory()
}

const hasReusableClone = async repoDir =>
  hasGitDirectory(repoDir) && !(await isPartialClone(repoDir))

const upsertLockDir = repoDir => `${repoDir}${UPSERT_LOCK_SUFFIX}`

const readLockPid = async lockDir => {
  try {
    return await readFile(path.join(lockDir, UPSERT_LOCK_PID_FILE), 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return
    throw error
  }
}

const lockPidIsBlank = pidText => pidText === undefined || pidText.trim() === ''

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

const lockIsStale = async lockDir => {
  if (!(await lockOwnerIsAlive(lockDir))) return true
  if (!lockPidIsBlank(await readLockPid(lockDir))) return false
  const ageMs = Date.now() - statSync(lockDir).mtimeMs
  return ageMs > UPSERT_LOCK_TIMEOUT_MS
}

const acquireUpsertLock = async repoDir => {
  const lockDir = upsertLockDir(repoDir)
  const started = Date.now()
  await mkdir(path.dirname(repoDir), { recursive: true })
  while (true) {
    try {
      await mkdir(lockDir)
      await writeFile(
        path.join(lockDir, UPSERT_LOCK_PID_FILE),
        String(process.pid)
      )
      return lockDir
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
      try {
        if (await lockIsStale(lockDir)) {
          await rm(lockDir, { recursive: true, force: true })
          continue
        }
      } catch (staleError) {
        if (staleError.code !== 'ENOENT') throw staleError
        continue
      }
      if (Date.now() - started > UPSERT_LOCK_TIMEOUT_MS) throw error
      await delay(UPSERT_LOCK_RETRY_MS)
    }
  }
}

const releaseUpsertLock = async lockDir => {
  const pidText = await readLockPid(lockDir)
  if (lockPidIsBlank(pidText) || pidText.trim() !== String(process.pid)) return
  await rm(lockDir, { recursive: true, force: true })
}

const upsertSkillsRepositoryUnlocked = async (repoDir, repoUrl) => {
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
}

const upsertSkillsRepository = async (
  repoDir = SKILLS_REPO_DIR,
  repoUrl = SKILLS_REPO_URL
) => {
  const lockDir = await acquireUpsertLock(repoDir)
  try {
    await upsertSkillsRepositoryUnlocked(repoDir, repoUrl)
  } finally {
    await releaseUpsertLock(lockDir)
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
