export const LISTING_GROUPS = [
  {
    id: 'directories',
    title: 'Directories',
    description: 'Catalogs where developers look for the right tool.',
    listings: [
      {
        name: 'AlternativeTo',
        url: 'https://alternativeto.net/software/microlink-io/about/',
        description: 'Software alternatives, ranked by the votes of its users.'
      },
      {
        name: 'Product Hunt',
        url: 'https://www.producthunt.com/products/microlink',
        description: 'Where new products launch and the community votes.'
      },
      {
        name: 'SaaSHub',
        url: 'https://www.saashub.com/microlink',
        description: 'Independent marketplace comparing software alternatives.'
      },
      {
        name: 'ToolsGrid',
        url: 'https://toolsgrid.ai/tool/microlink',
        description: 'Directory of AI and software tools, with reviews.'
      },
      {
        name: 'Glama',
        url: 'https://glama.ai/mcp/servers/microlinkhq/mcp',
        description: 'MCP server directory, listing the official Microlink MCP.'
      }
    ]
  },
  {
    id: 'comparisons',
    title: 'Comparisons',
    description: 'Side by side on price, plans and benchmarks.',
    listings: [
      {
        name: 'Datacircle',
        url: 'https://datacircle.dev/web-scraping-apis/microlink/39-monthly-pro-46000-requests-month-get-html-markdown-text-links-images-and-screenshot',
        description: 'Web scraping APIs compared by price per plan.'
      }
    ]
  },
  {
    id: 'roundups',
    title: 'Roundups',
    description: 'Guides that pick the best APIs for the job.',
    listings: [
      {
        name: 'Geekflare',
        url: 'https://geekflare.com/guides/best-screenshot-apis/',
        description: 'The best website screenshot APIs for developers.'
      },
      {
        name: 'Apidog',
        url: 'https://apidog.com/blog/free-screenshot-apis/',
        description: 'Free screenshot APIs, compared.'
      },
      {
        name: 'Lilach Bullock',
        url: 'https://www.lilachbullock.com/best-website-screenshot-tools/',
        description: 'The best website screenshot tools for URLs and APIs.'
      }
    ]
  }
]

export const LISTINGS = LISTING_GROUPS.flatMap(({ listings }) => listings)

export const hostnameOf = url => new URL(url).hostname.replace(/^www\./, '')
