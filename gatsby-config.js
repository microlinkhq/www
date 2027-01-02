'use strict'

const { URL } = require('url')
const path = require('path')

const { serializeBlogFeed } = require('./src/helpers/feed')
const { sitemapPages } = require('./src/helpers/sitemap-pages')
const { draftPosts } = require('./src/build/draft-posts')

const isDev = (process.env.NODE_ENV || 'development') === 'development'

const log = (...args) => {
  if (process.env.DEBUG) {
    console.log(...args)
  }
}

const { SITE_URL, CANONICAL_URL, CDN_URL, OG_IMAGE_BASE } = require('./env')

const { OG_IMAGE_VERSION } = require('./src/helpers/og-image-version')

module.exports = {
  trailingSlash: 'never',
  flags: {
    DEV_SSR: process.env.DEV_SSR === 'true',
    FAST_DEV: true,
    PARALLEL_SOURCING: true,
    PRESERVE_FILE_DOWNLOAD_CACHE: true
  },
  siteMetadata: {
    name: 'Microlink',
    author: 'Microlink Labs, S.L.',
    headline: 'Microlink | Web scraping API for AI agents',
    description:
      'The web scraping API for AI agents. Any URL, rendered in a real browser, returned as HTML, markdown, screenshots or PDFs over MCP or code. Free API key.',
    siteUrl: SITE_URL,
    canonicalUrl: CANONICAL_URL,
    ogImageBase: OG_IMAGE_BASE,
    ogImageVersion: OG_IMAGE_VERSION,
    twitter: '@microlinkhq',
    image: new URL('logo/banner.jpeg', CDN_URL).toString(),
    logo: new URL('logo/logo.png', CDN_URL).toString(),
    dataLabel1: 'API',
    dataLabel2: 'Documentation',
    dataValue1: 'api.microlink.io',
    dataValue2: 'microlink.io/docs',

    cdnUrl: CDN_URL
  },
  plugins: [
    'gatsby-plugin-styled-components',
    'gatsby-plugin-catch-links',
    {
      resolve: 'gatsby-plugin-sass',
      options: {
        sassOptions: {
          precision: 8,
          silenceDeprecations: ['legacy-js-api']
        },
        postCssPlugins: require('./postcss.config').plugins
      }
    },
    'gatsby-transformer-json',
    {
      resolve: 'gatsby-source-filesystem',
      options: {
        name: 'data',
        path: path.join(__dirname, 'data'),
        ignore: ['**/skills-repo/**', '**/skills-content/**']
      }
    },
    !isDev && {
      resolve: 'gatsby-source-filesystem',
      options: {
        path: path.join(__dirname, 'src/pages'),
        name: 'pages'
      }
    },
    {
      resolve: 'gatsby-source-filesystem',
      options: {
        path: path.join(__dirname, 'src/content'),
        name: 'content',
        ignore: isDev ? [] : draftPosts().map(post => `**/content/blog/${post}`)
      }
    },
    {
      resolve: 'gatsby-source-filesystem',
      options: {
        path: path.join(__dirname, 'data/skills-content'),
        name: 'skills-content'
      }
    },
    {
      resolve: 'gatsby-plugin-canonical-urls',
      options: {
        siteUrl: CANONICAL_URL
      }
    },
    {
      resolve: 'gatsby-plugin-mdx',
      options: {
        extensions: ['.mdx', '.md'],
        mdxOptions: require('./src/plugins/mdx-options')
      }
    },
    'gatsby-transformer-yaml',
    {
      resolve: 'gatsby-plugin-sitemap',
      options: {
        excludes: [
          '/404',
          '/404.html',
          '/dev-404-page',
          '/offline-plugin-app-shell-fallback',
          '/styleguide'
        ],
        query: `
        {
          site {
            siteMetadata {
              siteUrl
            }
          }
          allSitePage {
            nodes {
              path
            }
          }
          allMdx {
            edges {
              node {
                fields {
                  slug
                  lastmod
                }
                frontmatter {
                  date
                }
              }
            }
          }
          allFile(filter: { sourceInstanceName: { eq: "pages" } }) {
            nodes {
              absolutePath
              relativePath
              relativeDirectory
              name
              mtime
              fields {
                lastmod
              }
            }
          }
        }
      `,
        resolvePages: sitemapPages,
        serialize: ({ path: url, lastmod }) => {
          if (!lastmod) {
            log('not lastmod found', { url, lastmod })
            throw new Error(`not lastmod found for '${url}'`)
          }
          return { url, lastmod }
        }
      }
    },
    {
      resolve: 'gatsby-plugin-feed',
      options: {
        query: `
        {
          site {
            siteMetadata {
              siteUrl
            }
          }
        }
        `,
        feeds: [
          {
            setup: ({ query: { site }, ...rest }) => ({
              ...rest,
              site_url: site.siteMetadata.siteUrl,
              feed_url: `${site.siteMetadata.siteUrl}/rss.xml`
            }),
            serialize: ({ query: { site, allMdx } }) =>
              serializeBlogFeed({
                siteUrl: site.siteMetadata.siteUrl,
                nodes: allMdx.nodes
              }),
            query: `
            {
              allMdx(
                filter: { fields: { slug: { regex: "/^\\/blog\\//" } } }
                sort: [
                  { frontmatter: { date: DESC } }
                  { fields: { slug: ASC } }
                ]
                limit: 25
              ) {
                nodes {
                  excerpt(pruneLength: 240)
                  fields {
                    slug
                  }
                  frontmatter {
                    title
                    description
                    date
                  }
                }
              }
            }
            `,
            output: '/rss.xml',
            title: 'Microlink Blog',
            description: 'Engineering details through Microlink.',
            language: 'en',
            custom_namespaces: {
              sy: 'http://purl.org/rss/1.0/modules/syndication/'
            },
            custom_elements: [
              { 'sy:updatePeriod': 'weekly' },
              { 'sy:updateFrequency': 1 }
            ]
          }
        ]
      }
    }
  ].filter(Boolean)
}
