export const LISTING_GROUPS = [
  {
    id: 'directories',
    title: 'Directories',
    listings: [
      {
        name: 'AlternativeTo',
        url: 'https://alternativeto.net/software/microlink-io/about/',
        logo: '/images/featured/alternativeto.png',
        description: 'Software alternatives, ranked by the votes of its users.'
      },
      {
        name: 'Product Hunt',
        url: 'https://www.producthunt.com/products/microlink',
        logo: '/images/featured/producthunt.svg',
        description: 'Where new products launch and the community votes.'
      },
      {
        name: 'SaaSHub',
        url: 'https://www.saashub.com/microlink',
        logo: '/images/featured/saashub.png',
        description: 'Independent marketplace comparing software alternatives.'
      },
      {
        name: 'SourceForge',
        url: 'https://sourceforge.net/software/product/Microlink/',
        logo: '/images/featured/sourceforge.png',
        description: 'Business software reviews and comparisons.'
      },
      {
        name: 'SpotSaaS',
        url: 'https://www.spotsaas.com/product/microlink',
        logo: '/images/featured/spotsaas.png',
        description: 'SaaS reviews, pricing and alternatives.'
      },
      {
        name: 'ToolsGrid',
        url: 'https://toolsgrid.ai/tool/microlink',
        logo: '/images/featured/toolsgrid.png',
        description: 'Directory of AI and software tools, with reviews.'
      },
      {
        name: 'Grepedia',
        url: 'https://grepedia.udohjeremiah.com/tools/@microlink',
        logo: '/images/featured/grepedia.png',
        description: 'Directory of developer tools for AI agents.'
      },
      {
        name: 'Glama',
        url: 'https://glama.ai/mcp/servers/microlinkhq/mcp',
        logo: '/images/featured/glama.png',
        description: 'MCP server directory, listing the official Microlink MCP.'
      }
    ]
  },
  {
    id: 'api-catalogs',
    title: 'API catalogs',
    listings: [
      {
        name: 'Public APIs on GitHub',
        url: 'https://github.com/public-apis/public-apis#open-data',
        logo: '/images/featured/github.png',
        description: 'The community list of free APIs, with over 500,000 stars.'
      },
      {
        name: 'Public APIs',
        url: 'https://publicapis.dev/resource/microlink-io/cafoxapc',
        logo: '/images/featured/publicapis.png',
        description: 'Searchable catalog of public APIs.'
      },
      {
        name: 'Jentic',
        url: 'https://jentic.com/apis/microlink.io/microlink',
        logo: '/images/featured/jentic.png',
        description: 'API catalog for AI agents.'
      }
    ]
  },
  {
    id: 'comparisons',
    title: 'Comparisons',
    listings: [
      {
        name: 'Datacircle',
        url: 'https://datacircle.dev/web-scraping-apis/microlink/39-monthly-pro-46000-requests-month-get-html-markdown-text-links-images-and-screenshot',
        logo: '/images/featured/datacircle.png',
        description: 'Web scraping APIs compared by price per plan.'
      }
    ]
  },
  {
    id: 'roundups',
    title: 'Roundups',
    listings: [
      {
        name: 'Geekflare',
        url: 'https://geekflare.com/guides/best-screenshot-apis/',
        logo: '/images/featured/geekflare.svg',
        description: 'The best website screenshot APIs for developers.'
      },
      {
        name: 'Apidog',
        url: 'https://apidog.com/blog/free-screenshot-apis/',
        logo: '/images/featured/apidog.png',
        description: 'Free screenshot APIs, compared.'
      },
      {
        name: 'ScreenshotEngine',
        url: 'https://www.screenshotengine.com/blog/best-screenshot-api',
        logo: '/images/featured/screenshotengine.png',
        description: 'The best screenshot API services for developers.'
      },
      {
        name: 'Lilach Bullock',
        url: 'https://www.lilachbullock.com/best-website-screenshot-tools/',
        logo: '/images/featured/lilachbullock.png',
        description: 'The best website screenshot tools for URLs and APIs.'
      }
    ]
  }
]

export const LISTINGS = LISTING_GROUPS.flatMap(({ listings }) => listings)

export const hostnameOf = url => new URL(url).hostname.replace(/^www\./, '')
