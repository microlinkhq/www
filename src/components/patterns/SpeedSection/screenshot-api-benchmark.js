const PROVIDER_NAMES = {
  microlink: 'Microlink',
  apiflash: 'ApiFlash',
  screenshotapi: 'ScreenshotAPI',
  screenshotmachine: 'Screenshot\u00a0Machine',
  screenshotone: 'ScreenshotOne',
  urlbox: 'Urlbox'
}

export const SCREENSHOT_API_BENCHMARK = {
  timestamp: '2026-03',
  testUrls: [
    {
      url: 'https://vercel.com',
      width: 1920,
      fullPage: true,
      format: 'jpeg'
    },
    {
      url: 'https://example.com',
      width: 1280,
      height: 800,
      fullPage: false,
      format: 'png'
    },
    {
      url: 'https://stripe.com',
      width: 393,
      height: 852,
      fullPage: false,
      format: 'jpeg'
    },
    {
      url: 'https://screenshotone.com',
      width: 1920,
      fullPage: true,
      format: 'png'
    },
    {
      url: 'https://news.ycombinator.com',
      width: 1440,
      fullPage: true,
      format: 'jpeg'
    },
    {
      url: 'https://github.com/trending',
      width: 768,
      height: 1024,
      fullPage: false,
      format: 'png'
    },
    {
      url: 'https://www.framer.com',
      width: 1920,
      height: 1800,
      fullPage: false,
      format: 'jpeg'
    }
  ],
  results: {
    apiflash: {
      name: PROVIDER_NAMES.apiflash,
      summary: {
        avgColdDuration: 9463.2,
        totalColdDuration: 66242.4
      },
      perUrl: [
        {
          url: 'https://vercel.com',
          coldDuration: 14232.91
        },
        {
          url: 'https://example.com',
          coldDuration: 1819.86
        },
        {
          url: 'https://stripe.com',
          coldDuration: 5900.18
        },
        {
          url: 'https://screenshotone.com',
          coldDuration: 9802.49
        },
        {
          url: 'https://news.ycombinator.com',
          coldDuration: 1967.53
        },
        {
          url: 'https://github.com/trending',
          coldDuration: 5365.86
        },
        {
          url: 'https://www.framer.com',
          coldDuration: 27153.57
        }
      ]
    },
    microlink: {
      name: PROVIDER_NAMES.microlink,
      summary: {
        avgColdDuration: 4111.84,
        totalColdDuration: 28782.87
      },
      perUrl: [
        {
          url: 'https://vercel.com',
          coldDuration: 6361.22
        },
        {
          url: 'https://example.com',
          coldDuration: 967.96
        },
        {
          url: 'https://stripe.com',
          coldDuration: 3217.22
        },
        {
          url: 'https://screenshotone.com',
          coldDuration: 5474.39
        },
        {
          url: 'https://news.ycombinator.com',
          coldDuration: 3435.08
        },
        {
          url: 'https://github.com/trending',
          coldDuration: 3059.69
        },
        {
          url: 'https://www.framer.com',
          coldDuration: 6267.31
        }
      ]
    },
    screenshotapi: {
      name: PROVIDER_NAMES.screenshotapi,
      summary: {
        avgColdDuration: 5915.71,
        totalColdDuration: 41409.99
      },
      perUrl: [
        {
          url: 'https://vercel.com',
          coldDuration: 6143.4
        },
        {
          url: 'https://example.com',
          coldDuration: 4987.8
        },
        {
          url: 'https://stripe.com',
          coldDuration: 5613.77
        },
        {
          url: 'https://screenshotone.com',
          coldDuration: 6805.46
        },
        {
          url: 'https://news.ycombinator.com',
          coldDuration: 5384.65
        },
        {
          url: 'https://github.com/trending',
          coldDuration: 6174.08
        },
        {
          url: 'https://www.framer.com',
          coldDuration: 6300.83
        }
      ]
    },
    screenshotmachine: {
      name: PROVIDER_NAMES.screenshotmachine,
      summary: {
        avgColdDuration: 6099.77,
        totalColdDuration: 42698.4
      },
      perUrl: [
        {
          url: 'https://vercel.com',
          coldDuration: 9790.6
        },
        {
          url: 'https://example.com',
          coldDuration: 1321.19
        },
        {
          url: 'https://stripe.com',
          coldDuration: 3167.16
        },
        {
          url: 'https://screenshotone.com',
          coldDuration: 12403.69
        },
        {
          url: 'https://news.ycombinator.com',
          coldDuration: 4328.76
        },
        {
          url: 'https://github.com/trending',
          coldDuration: 3898.21
        },
        {
          url: 'https://www.framer.com',
          coldDuration: 7788.79
        }
      ]
    },
    screenshotone: {
      name: PROVIDER_NAMES.screenshotone,
      summary: {
        avgColdDuration: 7711.14,
        totalColdDuration: 53977.99
      },
      perUrl: [
        {
          url: 'https://vercel.com',
          coldDuration: 12695.34
        },
        {
          url: 'https://example.com',
          coldDuration: 3134.84
        },
        {
          url: 'https://stripe.com',
          coldDuration: 5677.9
        },
        {
          url: 'https://screenshotone.com',
          coldDuration: 12138.63
        },
        {
          url: 'https://news.ycombinator.com',
          coldDuration: 6857.3
        },
        {
          url: 'https://github.com/trending',
          coldDuration: 6058.52
        },
        {
          url: 'https://www.framer.com',
          coldDuration: 7415.46
        }
      ]
    },
    urlbox: {
      name: PROVIDER_NAMES.urlbox,
      summary: {
        avgColdDuration: 7334.22,
        totalColdDuration: 51339.56
      },
      perUrl: [
        {
          url: 'https://vercel.com',
          coldDuration: 14952.83
        },
        {
          url: 'https://example.com',
          coldDuration: 2331.45
        },
        {
          url: 'https://stripe.com',
          coldDuration: 3678.79
        },
        {
          url: 'https://screenshotone.com',
          coldDuration: 14975.56
        },
        {
          url: 'https://news.ycombinator.com',
          coldDuration: 4748.08
        },
        {
          url: 'https://github.com/trending',
          coldDuration: 4266.84
        },
        {
          url: 'https://www.framer.com',
          coldDuration: 6386.01
        }
      ]
    }
  }
}

export const benchmarkAgainst = competitorKey => ({
  timestamp: SCREENSHOT_API_BENCHMARK.timestamp,
  testUrls: SCREENSHOT_API_BENCHMARK.testUrls,
  results: {
    microlink: SCREENSHOT_API_BENCHMARK.results.microlink,
    [competitorKey]: SCREENSHOT_API_BENCHMARK.results[competitorKey]
  }
})
