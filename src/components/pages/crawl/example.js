export const CRAWL_EXAMPLE = {
  request: {
    url: 'https://microlink.io',
    crawl: { include: '/docs/guides/pdf/*', limit: 2 },
    markdown: true
  },
  response: {
    status: 'success',
    data: {
      crawl: {
        total: 2,
        completed: 2,
        failed: 0,
        stopped: null,
        pages: [
          {
            url: 'https://microlink.io/docs/guides/pdf/caching-and-performance',
            statusCode: 200,
            data: {
              title: 'PDF: Caching and performance - Microlink Guides',
              markdown: '---\ntitle: "PDF: Caching and performance …'
            },
            error: null
          },
          {
            url: 'https://microlink.io/docs/guides/pdf/embedding',
            statusCode: 200,
            data: {
              title: 'PDF: Delivery and embedding - Microlink Guides',
              markdown: '---\ntitle: "PDF: Delivery and embedding …'
            },
            error: null
          }
        ],
        cursor: null
      }
    }
  }
}

export const WEBHOOK_REQUEST = `curl -G https://pro.microlink.io \\
  -H "x-api-key: $MICROLINK_API_KEY" \\
  -d url=https://microlink.io \\
  -d 'crawl.include=/docs/guides/pdf/*' \\
  -d crawl.limit=2 \\
  -d markdown=true \\
  -d detach.webhook=https://example.com/microlink`

export const WEBHOOK_CHECK = `import { Webhook } from 'standardwebhooks'

const webhook = new Webhook(process.env.MICROLINK_API_KEY, {
  format: 'raw'
})

export const readDelivery = (rawBody, headers) => {
  const { data } = webhook.verify(rawBody, headers)
  const { pages, cursor } = data.crawl
  return { pages, cursor }
}`
