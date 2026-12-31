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
        pages: [
          {
            url: 'https://microlink.io/docs/guides/pdf/caching-and-performance',
            data: {
              markdown: '---\ntitle: "PDF: Caching and performance …'
            }
          },
          {
            url: 'https://microlink.io/docs/guides/pdf/embedding',
            data: {
              markdown: '---\ntitle: "PDF: Delivery and embedding …'
            }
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
  -d crawl.limit=4 \\
  -d markdown=true \\
  -d detach.webhook=https://example.com/microlink`

export const WEBHOOK_CHECK = `import { Webhook } from 'standardwebhooks'

const webhook = new Webhook(process.env.MICROLINK_API_KEY, {
  format: 'raw'
})

export const readDelivery = (rawBody, headers) => {
  const { data, code } = webhook.verify(rawBody, headers)
  if (!data?.crawl) return { error: code }
  const { pages, cursor } = data.crawl
  return { pages, cursor }
}`
