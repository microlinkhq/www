'use strict'

const { readFileSync } = require('node:fs')
const { createFilePath } = require('gatsby-source-filesystem')
const path = require('node:path')

const { getLastModifiedDate, getStampedDate } = require('./src/helpers/git')
const { addPageDates } = require('./src/helpers/git/date')
const { publishAgentSkills } = require('./src/helpers/agent-skills')
const { writeSitemapUrlset } = require('./src/helpers/sitemap-urlset')
const {
  parseLatestChangelogEntry
} = require('./src/helpers/parse-latest-changelog-entry')
const { contentLastModified } = require('./src/helpers/content-last-modified')
const {
  embedProviderSlug
} = require('./src/components/pages/embed-url/indexable')
const { createMarkdownPages } = require('./src/build/mdx-pages')
const { createPageMarkdownFiles } = require('./src/build/page-markdown-files')
const { generateOgImages } = require('./src/build/og-cards')
const { publishFlags } = require('./src/build/flags')

exports.createSchemaCustomization = ({ actions }) => {
  const { createTypes } = actions
  createTypes(`
    type MdxFrontmatter {
      description: String
      metaTitle: String
      metaDescription: String
      authors: [String]
      website: String
      githubUrl: String
      skillUrl: String
      modified: Date @dateformat
    }
    type ChangelogLatestEntry {
      tag: String
      product: String
      description: String
      href: String
    }
    type MdxFields {
      latestEntry: ChangelogLatestEntry
    }
  `)
}

exports.onPreBootstrap = () => {
  publishFlags(path.join(process.cwd(), 'public'))
}

const DEV_SHELL_PAGE_COMPONENTS =
  'data:text/javascript,export default{components:{},head:{}}'

const withoutPageComponents = plugins =>
  plugins.normalModuleReplacement(/\$virtual\/async-requires$/, resource => {
    resource.request = DEV_SHELL_PAGE_COMPONENTS
  })

exports.onCreateWebpackConfig = ({ stage, actions, getConfig, plugins }) => {
  if (stage === 'develop-html' && !process.env.GATSBY_EXPERIMENTAL_DEV_SSR) {
    actions.setWebpackConfig({ plugins: [withoutPageComponents(plugins)] })
  }

  actions.setWebpackConfig({
    resolve: {
      modules: [path.resolve(__dirname, 'src'), 'node_modules'],
      alias: {
        'microlink.io/cli': require.resolve('microlink.io/cli')
      },
      fallback: {
        path: require.resolve('path-browserify'),
        fs: false,
        os: false,
        http: false,
        https: false,
        crypto: false,
        child_process: false,
        zlib: false,
        util: false,
        assert: false,
        stream: false,
        constants: false,
        'node:fs': false,
        'node:os': false,
        'node:http': false,
        'node:crypto': false,
        'node:util': false,
        'node:zlib': false,
        'node:path': false,
        'node:child_process': false
      }
    }
  })

  if (stage === 'build-javascript' || stage === 'build-html') {
    const config = getConfig()
    config.devtool = false
    actions.replaceWebpackConfig(config)
  }

  if (stage === 'develop' || stage === 'develop-html') {
    const config = getConfig()
    config.devtool = 'eval'
    config.cache = { type: 'memory' }
    actions.replaceWebpackConfig(config)
  }
}

const SKILLS_DATA_PATH = path.join(process.cwd(), 'data', 'skills.json')

const createAgentSkillsIndex = ({ reporter }) => {
  publishAgentSkills({
    skillsPath: SKILLS_DATA_PATH,
    repoDir: path.join(process.cwd(), 'data', 'skills-repo'),
    outputDir: path.join(
      process.cwd(),
      'public',
      '.well-known',
      'agent-skills'
    ),
    warn: message => reporter.warn(message),
    info: message => reporter.info(message)
  })
}

const createSitemapUrlset = ({ reporter }) => {
  const urls = writeSitemapUrlset(path.join(process.cwd(), 'public'))
  reporter.info(`sitemap.xml written with ${urls} urls`)
}

exports.onPostBuild = async ({ graphql, reporter }) => {
  createSitemapUrlset({ reporter })
  createAgentSkillsIndex({ reporter })
  await createPageMarkdownFiles({ graphql, reporter })
  await generateOgImages({ graphql, reporter })
}

exports.onCreateNode = async ({ node, getNode, actions }) => {
  const { createNodeField } = actions
  if (node.internal.type === 'File') {
    const lastmod = getStampedDate(node.absolutePath) || node.mtime

    if (lastmod) {
      createNodeField({
        node,
        name: 'lastmod',
        value: lastmod
      })
    }
  }

  if (node.internal.type === 'Mdx') {
    const fileNode = getNode(node.parent)
    const isSkillContent = fileNode?.sourceInstanceName === 'skills-content'
    const slug = isSkillContent
      ? `/skills/${fileNode.name}/`
      : createFilePath({ node, getNode, basePath: 'src/content' })

    createNodeField({
      node,
      name: 'slug',
      value: slug
    })

    const contentFilePath = node.internal.contentFilePath
    if (contentFilePath) {
      try {
        const lastmod = await contentLastModified(node, getLastModifiedDate)
        createNodeField({
          node,
          name: 'lastmod',
          value: lastmod
        })
      } catch (_) {
        if (fileNode && fileNode.mtime) {
          createNodeField({
            node,
            name: 'lastmod',
            value: fileNode.mtime
          })
        }
      }

      if (slug === '/fragments/changelog/') {
        const latestEntry = parseLatestChangelogEntry(
          readFileSync(contentFilePath, 'utf8')
        )
        if (latestEntry) {
          createNodeField({
            node,
            name: 'latestEntry',
            value: latestEntry
          })
        }
      }
    }
  }
}

// In development, the ~300 provider subtool pages under
// /tools/embed-url/<provider>/ blow up the dev bundle. Build only the tool
// index plus the providers below locally; all of them still ship in production.
const DEV_PROVIDER_ALLOWLIST = new Set([
  'youtube',
  'youtube-shorts',
  'instagram',
  'spotify',
  'vimeo',
  'figma',
  'twitter-or-x',
  'tiktok',
  'facebook',
  'canva'
])

const isSkippedInDevelopment = pathname => {
  if (process.env.NODE_ENV !== 'development') return false

  const provider = embedProviderSlug(pathname)
  return Boolean(provider) && !DEV_PROVIDER_ALLOWLIST.has(provider)
}

exports.onCreatePage = ({ page, actions }) => {
  if (isSkippedInDevelopment(page.path)) return actions.deletePage(page)
  addPageDates({ page, actions })
}

exports.createPages = ({ graphql, actions }) => {
  const { createPage } = actions
  return createMarkdownPages({ graphql, createPage })
}
