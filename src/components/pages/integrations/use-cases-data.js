export const USE_CASES = [
  {
    text: 'Make a link preview card for github.com/vercel/next.js',
    href: '/link-preview'
  },
  {
    text: 'Extract URL metadata from stripe.com: title, description and image',
    href: '/metadata'
  },
  {
    text: 'Who wrote stripe.com/blog/how-we-built-it-usage-based-billing?',
    href: '/metadata'
  },
  {
    text: 'When was vercel.com/blog/fluid-how-we-built-serverless-servers published?',
    href: '/metadata'
  },
  {
    text: 'Run a URL redirect checker on github.com/zeit/next.js',
    href: '/metadata'
  },
  {
    text: 'Get the Open Graph image of github.com/microlinkhq/browserless and its size',
    href: '/metadata'
  },
  {
    text: 'Run an Open Graph checker and Twitter Card validator on vercel.com',
    href: '/tools/sharing-debugger'
  },
  {
    text: 'Show the social media preview of linear.app on Facebook, X and Slack',
    href: '/tools/sharing-debugger'
  },
  {
    text: 'Convert the website react.dev/learn to Markdown for my LLM',
    href: '/tools/url-to-markdown'
  },
  {
    text: 'Do a URL to Markdown conversion of nodejs.org/en/about with reading time',
    href: '/use-cases/website-to-markdown/with-metadata'
  },
  {
    text: 'Convert en.wikipedia.org/wiki/HTML from HTML to text',
    href: '/text'
  },
  {
    text: 'Grab the fact box HTML (.infobox) from en.wikipedia.org/wiki/Markdown',
    href: '/html'
  },
  {
    text: 'Extract the article from developer.chrome.com/docs/lighthouse/overview',
    href: '/use-cases/website-to-markdown/clean-content'
  },
  {
    text: 'Be my web scraper and collect the quotes on quotes.toscrape.com',
    href: '/features/scraping'
  },
  {
    text: 'Convert PDF to Markdown from arxiv.org/pdf/1706.03762',
    href: '/use-cases/website-to-markdown/documents'
  },
  {
    text: 'Convert DOCX to Markdown from calibre-ebook.com/downloads/demos/demo.docx',
    href: '/use-cases/website-to-markdown/documents'
  },
  {
    text: 'Convert an ebook to Markdown from gutenberg.org/files/11/11-h/11-h.htm, chapter 1 only',
    href: '/use-cases/website-to-markdown/documents'
  },
  {
    text: 'Save overreacted.io/a-complete-guide-to-useeffect as markdown study notes',
    href: '/tools/url-to-markdown'
  },
  {
    text: 'Convert HTML to Markdown from docs.stripe.com/webhooks for my support bot',
    href: '/use-cases/website-to-markdown/llm-context'
  },
  {
    text: 'Do RAG chunking on docs.github.com/en/webhooks/about-webhooks, split by heading',
    href: '/use-cases/website-to-markdown/llm-context'
  },
  {
    text: 'Save paulgraham.com/read.html as clean text to read later',
    href: '/text'
  },
  {
    text: 'Summarize the website news.ycombinator.com, front page only',
    href: '/markdown'
  },
  {
    text: 'Remove the navigation and footer from tailwindcss.com/docs/installation',
    href: '/use-cases/website-to-markdown/clean-content'
  },
  {
    text: 'Get the YouTube video transcript of www.youtube.com/watch?v=aircAruvnKk',
    href: '/use-cases/website-to-markdown/youtube-transcripts'
  },
  {
    text: 'Take a website screenshot of the vercel.com homepage for my moodboard',
    href: '/tools/website-screenshot'
  },
  {
    text: 'Take a full page screenshot of linear.app',
    href: '/tools/website-screenshot/full-page'
  },
  {
    text: 'Take an element screenshot of the fact box on en.wikipedia.org/wiki/Markdown',
    href: '/use-cases/website-screenshot/capture-element'
  },
  {
    text: 'Convert the webpage apple.com to JPG at quality 80 for my slides',
    href: '/screenshot'
  },
  {
    text: 'Convert SVG to PNG, transparent, from cdn.microlink.io/logo/logo.svg',
    href: '/screenshot'
  },
  {
    text: 'Put stripe.com in a dark browser mockup',
    href: '/use-cases/website-screenshot/browser-frame'
  },
  {
    text: 'Screenshot github.com/sindresorhus/is-up/blob/main/index.js with a window frame for a slide',
    href: '/screenshot'
  },
  {
    text: 'Record a website video of stripe.com as a short MP4',
    href: '/tools/website-screenshot/animated'
  },
  {
    text: 'Make an iPhone screenshot of airbnb.com on a 15 Pro',
    href: '/tools/website-screenshot/mobile'
  },
  {
    text: 'Take a dark mode screenshot of developer.mozilla.org',
    href: '/use-cases/website-screenshot/dark-mode'
  },
  {
    text: 'Generate an OG image URL from a live screenshot of linear.app',
    href: '/use-cases/website-screenshot/open-graph-images'
  },
  {
    text: 'Add a GitHub README screenshot of react.dev to my “Built with” section',
    href: '/screenshot'
  },
  {
    text: 'Bulk screenshot vercel.com, stripe.com and linear.app in one go',
    href: '/tools/website-screenshot/bulk'
  },
  {
    text: 'Convert the website paulgraham.com/greatwork.html to PDF to read offline',
    href: '/tools/website-to-pdf'
  },
  {
    text: 'Convert the URL en.wikipedia.org/wiki/PDF to an A4 PDF',
    href: '/use-cases/website-to-pdf/paper-size-and-margins'
  },
  {
    text: 'Save the webpage github.com/pricing as PDF in landscape',
    href: '/use-cases/website-to-pdf/paper-size-and-margins'
  },
  {
    text: 'Make a PDF of pages 1 to 3 of en.wikipedia.org/wiki/Typography',
    href: '/pdf'
  },
  {
    text: 'Print the webpage stripe.com/pricing to PDF with its background colors',
    href: '/tools/website-to-pdf'
  },
  {
    text: 'PDF react.dev/learn as it looks on screen, not as it prints',
    href: '/use-cases/website-to-pdf/clean-layout'
  },
  {
    text: 'Bulk convert URL to PDF: microlink.io/pricing and microlink.io/pdf',
    href: '/tools/website-to-pdf/bulk'
  },
  {
    text: 'Download the website logo of spotify.com',
    href: '/brand'
  },
  {
    text: 'Download the github.com favicon as a square icon for my app',
    href: '/brand'
  },
  {
    text: 'Extract colors from the stripe.com logo image',
    href: '/use-cases/website-metadata/brand-colors'
  },
  {
    text: 'Get the website color palette of airbnb.com from a screenshot',
    href: '/brand'
  },
  {
    text: 'Get the Spotify embed code for open.spotify.com/track/1W2919zs8SBCLTrOB1ftQT',
    href: '/tools/embed-url/spotify'
  },
  {
    text: 'Generate the link embed HTML for github.com/microlinkhq/mql for my blog',
    href: '/embed'
  },
  {
    text: 'Find the video to download from w3schools.com/html/html5_video.asp',
    href: '/tools/video-downloader'
  },
  {
    text: 'Extract the audio from archive.org/details/testmp3testfile for my player',
    href: '/media'
  },
  {
    text: 'Get the direct MP4 link from archive.org/details/BigBuckBunny_124',
    href: '/tools/video-downloader'
  },
  {
    text: 'Extract all links from news.ycombinator.com, once each, as full URLs',
    href: '/use-cases/scraping/links-and-emails'
  },
  {
    text: 'List all images from the website books.toscrape.com to download the covers',
    href: '/features/scraping'
  },
  {
    text: 'Which video formats does w3schools.com/html/html5_video.asp serve?',
    href: '/media'
  },
  {
    text: 'Extract the press and fundraising emails from apache.org/foundation/contact.html',
    href: '/use-cases/scraping/links-and-emails'
  },
  {
    text: 'What is in the navigation menu of nodejs.org/en? List the links',
    href: '/use-cases/scraping/links-and-emails'
  },
  {
    text: 'List the lazy-loaded images on verlok.github.io/vanilla-lazyload/demos/image_basic.html',
    href: '/use-cases/scraping/javascript-rendered-pages'
  },
  {
    text: 'Extract the sitemap URLs from microlink.io/sitemap.xml',
    href: '/tools/sitemap'
  },
  {
    text: 'Scrape the price and stock of books.toscrape.com/catalogue/a-light-in-the-attic_1000',
    href: '/use-cases/scraping/product-prices'
  },
  {
    text: 'Scrape the website news.ycombinator.com to JSON',
    href: '/use-cases/scraping/website-to-json'
  },
  {
    text: 'Summarize github.com/vercel/next.js, titled with its README heading',
    href: '/use-cases/website-metadata/custom-fields'
  },
  {
    text: 'How many points does the top story on news.ycombinator.com have?',
    href: '/features/scraping'
  },
  {
    text: 'Read api.github.com/repos/nodejs/node and tell me its star count',
    href: '/use-cases/scraping/json-endpoints'
  },
  {
    text: 'What technology does the linear.app website use?',
    href: '/insights'
  },
  {
    text: 'Which CDN and analytics does vercel.com use?',
    href: '/insights'
  },
  {
    text: 'Run a Lighthouse test on web.dev',
    href: '/insights'
  },
  {
    text: 'Run a website speed test and accessibility check on stripe.com',
    href: '/insights'
  },
  {
    text: 'Export a Lighthouse report of react.dev as HTML',
    href: '/insights'
  },
  {
    text: 'Run a mobile speed test on apple.com with Lighthouse',
    href: '/insights'
  },
  {
    text: 'Use the Google search API for “headless browser APIs”',
    href: '/search'
  },
  {
    text: 'Get Google News results on “WebGPU” this week',
    href: '/use-cases/search-api/news-monitoring'
  },
  {
    text: 'Search Google Images for large “Sagrada Familia” photos, with dimensions',
    href: '/use-cases/search-api/image-search'
  },
  {
    text: 'Search Google Videos for “sourdough tutorial” with duration and channel',
    href: '/search'
  },
  {
    text: 'Search Google Maps for “coffee roasters in Lisbon” with ratings',
    href: '/use-cases/search-api/local-business-leads'
  },
  {
    text: 'Compare Google Shopping prices for the “Keychron K2 keyboard”',
    href: '/use-cases/search-api/price-comparison'
  },
  {
    text: 'Search Google Scholar for “retrieval augmented generation” papers with PDFs',
    href: '/use-cases/search-api/scholar-citations'
  },
  {
    text: 'Run a Google Patents search for a “foldable phone hinge” with filing dates',
    href: '/use-cases/search-api/patent-search'
  },
  {
    text: 'Get Google autocomplete suggestions for “how to screenshot”',
    href: '/use-cases/search-api/keyword-research'
  },
  {
    text: 'Get the Google search results for “core web vitals” as Markdown',
    href: '/use-cases/search-api/serp-to-markdown'
  },
  {
    text: 'How many stories are on news.ycombinator.com right now? Count them with JavaScript',
    href: '/function'
  },
  {
    text: 'Click “More” on news.ycombinator.com, then list the stories',
    href: '/use-cases/scraping/load-more-and-pagination'
  },
  {
    text: 'How many headings does react.dev have? Count them with cheerio',
    href: '/use-cases/scraping/npm-packages-remotely'
  },
  {
    text: 'Convert HTML to image: “<h1>Launch day</h1>” as a PNG',
    href: '/tools/html-to-image'
  },
  {
    text: 'Generate a 1200×630 OG image that says “We just launched”',
    href: '/tools/html-to-image'
  },
  {
    text: 'Generate a sample receipt image for my checkout mockup: “2 coffees, total €7.00”',
    href: '/tools/html-to-image'
  },
  {
    text: 'Prerender the JavaScript app at todomvc.com/examples/react/dist and describe it',
    href: '/use-cases/scraping/javascript-rendered-pages'
  },
  {
    text: 'Screenshot quotes.toscrape.com/js once the quotes have appeared',
    href: '/use-cases/website-screenshot/dynamic-content'
  },
  {
    text: 'Take a screenshot of theguardian.com without ads or cookie banners',
    href: '/use-cases/website-screenshot/block-cookie-banners-and-ads'
  },
  {
    text: 'Disable JavaScript on quotes.toscrape.com/js and show what crawlers see',
    href: '/html'
  },
  {
    text: 'Inject CSS to hide the header on stripe.com, then screenshot it',
    href: '/features/automation'
  },
  {
    text: 'Inject jQuery into books.toscrape.com and use it to list the book titles',
    href: '/features/automation'
  },
  {
    text: 'Scroll to #History on en.wikipedia.org/wiki/Markdown and capture it',
    href: '/features/automation'
  },
  {
    text: 'Send custom HTTP headers (“X-Demo: hello”) to httpbin.org/headers',
    href: '/features/headers'
  },
  {
    text: 'Check how apple.com looks from Japan through a proxy',
    href: '/use-cases/website-screenshot/proxy-geolocation'
  },
  {
    text: 'Screenshot vercel.com and reuse that image for the next 24 hours',
    href: '/features/ttl'
  },
  {
    text: 'Preview github.com with stale-while-revalidate: cached now, fresh later',
    href: '/features/ttl'
  },
  {
    text: 'Use the Microlink MCP server in Cursor to screenshot vercel.com',
    href: '/docs/api/getting-started/mcp'
  },
  {
    text: 'Write a Node.js script that saves react.dev/learn as a PDF with Microlink',
    href: '/pdf/nodejs'
  }
]
