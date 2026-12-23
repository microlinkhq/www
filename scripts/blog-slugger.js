'use strict'

const { execFileSync } = require('child_process')
const { readFile, rename } = require('fs/promises')
const { slug } = require('github-slugger')
const path = require('path')
const fs = require('fs')

const git = require('../src/helpers/git')
const { parseFrontmatter } = require('./frontmatter')

const repoRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], {
  encoding: 'utf8'
}).trim()

const toRepoPath = filepath =>
  path.relative(repoRoot, path.resolve(filepath)).split(path.sep).join('/')

const existsInHead = filepath => {
  try {
    execFileSync('git', ['cat-file', '-e', `HEAD:${toRepoPath(filepath)}`], {
      stdio: 'pipe'
    })
    return true
  } catch {
    return false
  }
}

const main = async () => {
  const files = process.argv.slice(2)

  for (const filepath of files) {
    if (!filepath.includes('src/content/blog/')) continue
    if (existsInHead(filepath)) continue

    try {
      if (!fs.existsSync(filepath)) continue

      const fileContent = await readFile(filepath, 'utf-8')
      const { title } = parseFrontmatter(fileContent).data

      if (title) {
        const titleWithoutParentheses = title
          .replace(/\([^()]*\)/g, '')
          .replace(/\s+/g, ' ')
          .trim()
        const newFilename = `${slug(titleWithoutParentheses)}.md`
        const dirname = path.dirname(filepath)
        const newPath = path.join(dirname, newFilename)

        if (path.resolve(filepath) !== path.resolve(newPath)) {
          if (fs.existsSync(newPath)) {
            console.warn(`Skipping: ${newPath} already exists`)
            continue
          }

          try {
            await git.mv(filepath, newPath)
            console.log(`${filepath} -> ${newPath} (git)`)
          } catch (_) {
            await rename(filepath, newPath)
            console.log(`${filepath} -> ${newPath}`)
          }
        }
      }
    } catch (err) {
      console.error(`Error processing ${filepath}: ${err.message}`)
    }
  }
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
