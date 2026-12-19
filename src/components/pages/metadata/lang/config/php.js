import React from 'react'
import { Link } from 'components/elements/Link'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

const Accent = ({ children }) => (
  <span style={{ color: '#3e55ff' }}>{children}</span>
)

const PAGE_URL = 'https://microlink.io/metadata/php'

const php = {
  lang: 'php',
  label: 'PHP',

  meta: {
    title: 'PHP Metadata API: Extract Metadata from Any URL',
    description:
      'Extract title, description, image and logo from any URL in PHP with a single HTTP request. No HTML parsing, no headless browser. Open Graph, Twitter Cards and JSON-LD merged. Free to start.',
    structured: [
      {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        '@id': `${PAGE_URL}#article`,
        headline: 'Website Metadata API for PHP',
        name: 'Website Metadata API for PHP',
        description:
          'A developer guide to extracting website metadata programmatically in PHP over the Microlink REST API: request, extract, framework integration, and link previews without parsing HTML or running a headless browser.',
        url: PAGE_URL,
        inLanguage: 'en',
        proficiencyLevel: 'Beginner',
        dependencies: 'PHP 8.0+, cURL extension or file_get_contents',
        keywords:
          'php metadata api, website metadata api, url metadata php, open graph parser php, link preview api, url preview php',
        author: {
          '@type': 'Organization',
          name: 'Microlink',
          url: 'https://microlink.io'
        },
        publisher: {
          '@type': 'Organization',
          name: 'Microlink',
          url: 'https://microlink.io',
          logo: {
            '@type': 'ImageObject',
            url: 'https://cdn.microlink.io/logo/logo.png'
          }
        },
        isPartOf: {
          '@type': 'WebSite',
          '@id': 'https://microlink.io',
          url: 'https://microlink.io',
          name: 'Microlink'
        },
        about: {
          '@type': 'SoftwareApplication',
          name: 'Microlink Metadata API',
          url: 'https://microlink.io/metadata',
          applicationCategory: ['DeveloperApplication', 'WebAPI']
        },
        mainEntityOfPage: PAGE_URL
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Microlink',
            item: 'https://microlink.io'
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Metadata API',
            item: 'https://microlink.io/metadata'
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'PHP',
            item: PAGE_URL
          }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        '@id': `${PAGE_URL}#howto`,
        name: 'How to extract website metadata in PHP',
        description:
          'Extract title, description, image and logo from any URL in PHP with one HTTP request to the Microlink API in three steps.',
        tool: [
          { '@type': 'HowToTool', name: 'PHP' },
          { '@type': 'HowToTool', name: 'cURL' }
        ],
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Send the request',
            text: 'Make an HTTP GET to api.microlink.io with the url parameter.',
            url: `${PAGE_URL}#quickstart`
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Read the metadata',
            text: 'Decode the JSON response and read title, description, image and logo from data.'
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Use the metadata',
            text: 'Render a link preview, enrich a record, or store the fields.'
          }
        ]
      }
    ]
  },

  breadcrumb: [{ label: 'Metadata API', href: '/metadata' }, { label: 'PHP' }],

  hero: {
    title: (
      <>
        <Accent>PHP</Accent> Metadata API
      </>
    ),
    subtitle:
      'The metadata API for PHP apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.',
    demoAlt: 'PHP website metadata API example',
    primaryCta: { label: 'Get your free API key', cta: 'metadata-php:primary' },
    secondaryCta: {
      label: 'Read the docs',
      href: '/docs/api/getting-started/overview'
    }
  },

  quickstart: {
    title: (
      <>
        Extract <Accent>metadata</Accent> in PHP
      </>
    ),
    caption:
      'No package and no parser. The Microlink REST API turns any URL into normalized metadata with a single HTTP GET. Here it is with file_get_contents and the cURL extension that ship with PHP.',
    steps: [
      {
        title: 'Extract any URL',
        description:
          'A one-liner with file_get_contents, no Composer package to add. Point it at a page and read the metadata from the JSON response.',
        code: {
          language: 'php',
          title: 'extract.php',
          source: `<?php
$query = http_build_query(['url' => 'https://microlink.io']);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);
$data = $res['data'];

echo $data['title'];        // 'Microlink | Web scraping API for AI agents'
echo $data['description'];  // 'The web scraping API for AI agents. Any URL, rendered in a real browser, returned as HTML, markdown, screenshots or PDFs over MCP or code. Free API key.'
echo $data['image']['url']; // absolute URL
echo $data['logo']['url'];  // absolute URL`
        }
      },
      {
        title: 'Pick the fields you need',
        description:
          'Title, description, publisher, author, date, lang, image and logo all come back in one call. Build exactly the object your product needs.',
        code: {
          language: 'php',
          title: 'fields.php',
          source: `<?php
$query = http_build_query(['url' => 'https://microlink.io']);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);
$data = $res['data'];

$preview = [
  'title' => $data['title'],
  'description' => $data['description'],
  'publisher' => $data['publisher'],
  'author' => $data['author'],
  'date' => $data['date'],
  'lang' => $data['lang'],
  'image' => $data['image']['url'] ?? null,
  'logo' => $data['logo']['url'] ?? null,
];`
        }
      },
      {
        title: 'Render JavaScript pages',
        description:
          'Tags injected by client-side JavaScript only exist after the page renders. Prerender with a real browser and wait for them, still one request.',
        code: {
          language: 'php',
          title: 'spa.php',
          source: `<?php
$query = http_build_query([
  'url' => 'https://app.example.com',
  'prerender' => 'true',     // render JS in a real browser first
  'waitForSelector' => 'h1', // wait until the content exists
]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);

echo $res['data']['title'];`
        }
      },
      {
        title: 'Build a link preview',
        description:
          'Image and logo come back as absolute URLs to the original files. Drop them straight into an img tag and you have a link preview.',
        code: {
          language: 'php',
          title: 'link-preview.php',
          source: `<?php
$query = http_build_query(['url' => 'https://microlink.io']);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);
$data = $res['data'];

$image = $data['image']['url'] ?? $data['logo']['url'] ?? '';

echo "<a href='{$data['url']}' class='card'>
  <img src='$image' alt='' />
  <strong>{$data['title']}</strong>
  <p>{$data['description']}</p>
</a>";`
        }
      }
    ]
  },

  framework: {
    title: (
      <>
        Drop it into your <Accent>framework</Accent>
      </>
    ),
    caption:
      'A Laravel route, a Symfony controller, or a WordPress shortcode: the same request becomes your own metadata endpoint for link previews and embeds.',
    examples: [
      {
        id: 'laravel',
        label: 'Laravel',
        code: {
          language: 'php',
          title: 'routes/web.php',
          source: `<?php
use Illuminate\\Support\\Facades\\Http;
use Illuminate\\Support\\Facades\\Route;

// GET /preview?url=https://microlink.io
Route::get('/preview', function () {
    $res = Http::get('https://api.microlink.io', [
        'url' => request('url'),
    ]);

    $data = $res['data'];

    return [
        'title' => $data['title'],
        'description' => $data['description'],
        'image' => $data['image']['url'] ?? null,
        'logo' => $data['logo']['url'] ?? null,
    ];
});`
        }
      },
      {
        id: 'symfony',
        label: 'Symfony',
        code: {
          language: 'php',
          title: 'PreviewController.php',
          source: `<?php
namespace App\\Controller;

use Symfony\\Component\\HttpFoundation\\JsonResponse;
use Symfony\\Component\\Routing\\Annotation\\Route;
use Symfony\\Contracts\\HttpClient\\HttpClientInterface;

class PreviewController
{
    // GET /preview?url=https://microlink.io
    #[Route('/preview')]
    public function show(HttpClientInterface $client): JsonResponse
    {
        $res = $client->request('GET', 'https://api.microlink.io', [
            'query' => ['url' => $_GET['url']],
        ])->toArray();

        $data = $res['data'];

        return new JsonResponse([
            'title' => $data['title'],
            'description' => $data['description'],
            'image' => $data['image']['url'] ?? null,
        ]);
    }
}`
        }
      },
      {
        id: 'wordpress',
        label: 'WordPress',
        code: {
          language: 'php',
          title: 'functions.php',
          source: `<?php
// [microlink_card url="https://microlink.io"]
add_shortcode('microlink_card', function ($atts) {
    $endpoint = add_query_arg(
        ['url' => $atts['url']],
        'https://api.microlink.io'
    );

    $res = wp_remote_get($endpoint);
    $data = json_decode(wp_remote_retrieve_body($res), true)['data'];

    $image = esc_url($data['image']['url'] ?? '');

    return "<a href='{$data['url']}' class='card'>
      <img src='$image' alt='' />
      <strong>{$data['title']}</strong>
    </a>";
});`
        }
      },
      {
        id: 'php',
        label: 'Plain PHP',
        code: {
          language: 'php',
          title: 'metadata.php',
          source: `<?php
// php metadata.php https://microlink.io
$query = http_build_query(['url' => $argv[1]]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);

echo json_encode($res['data'], JSON_PRETTY_PRINT);`
        }
      }
    ]
  },

  comparison: {
    title: (
      <>
        Skip the <Accent>tag-parsing</Accent> maintenance
      </>
    ),
    caption:
      'Rolling your own means fetching HTML, parsing Open Graph and Twitter Cards with DOMDocument, merging JSON-LD and oEmbed, and adding Panther for JavaScript-injected tags. The API gives you normalized metadata from any page without any of the moving parts.',
    columns: [
      {
        tone: 'negative',
        heading: 'DIY tag parsing',
        points: [
          'Fetch the HTML and parse og, twitter and meta tags yourself',
          'Merge JSON-LD, oEmbed and microdata by hand: every site differs',
          'Resolve relative image and logo URLs against redirects yourself',
          'JavaScript-injected tags need a headless browser: a 300 MB binary',
          'Each browser eats hundreds of MB of RAM per worker',
          'You build the caching, retries and autoscaling'
        ]
      },
      {
        tone: 'positive',
        heading: 'Microlink for PHP',
        points: [
          'One HTTP request: cURL or file_get_contents, no extension to add',
          'Open Graph, Twitter Cards, JSON-LD and oEmbed merged for you',
          'Image and logo as absolute URLs, relative paths resolved',
          'JavaScript-injected tags captured with prerender=true',
          'Cached responses from a global edge network',
          'Autoscaled fleet with a 99.9% uptime SLA on paid plans'
        ]
      }
    ]
  },

  features: {
    title: (
      <>
        Built for the way you write <Accent>PHP</Accent>.
      </>
    ),
    caption: (
      <>
        A REST API that feels native in PHP: one call, JSON back, and at home in
        anything from a script to a Laravel app. Read the{' '}
        <Link href='/docs/api/getting-started/overview'>API overview</Link> to
        go deeper.
      </>
    ),
    items: [
      {
        title: 'No HTML Parsing',
        description:
          'No tag soup, no regex, no DOM library to install. One HTTP GET returns a normalized JSON object.'
      },
      {
        title: 'cURL or file_get_contents',
        description:
          'Use the bundled cURL extension or a one-line file_get_contents. It is a plain HTTP GET, with no Composer package required.'
      },
      {
        title: 'Every Source Merged',
        description:
          'Open Graph, Twitter Cards, JSON-LD, oEmbed, microdata and plain HTML tags are merged into a single normalized response.'
      },
      {
        title: 'Absolute Asset URLs',
        description:
          'Image and logo come back as absolute URLs to the original files, with relative paths already resolved.'
      },
      {
        title: 'JavaScript Rendering',
        description:
          'Tags injected by client-side JavaScript are captured too, with prerender=true and waitForSelector.'
      },
      {
        title: 'Link Preview Ready',
        description:
          'Title, description, image, logo and publisher are exactly the fields a link preview card needs. One call, one card.'
      },
      {
        title: 'Framework Friendly',
        description:
          'Drop it into Laravel, Symfony, or WordPress as a route, controller, or shortcode in a few lines.'
      },
      {
        title: 'Zero Infrastructure',
        description:
          'Managed Headless Chrome, autoscaled and load-balanced. No browser pool, no servers, no patching to maintain.'
      },
      {
        title: 'Generous Free Tier',
        description: `Sign up for a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day with proxy, headers and ttl, no credit card.`
      }
    ]
  },

  tool: {
    title: (
      <>
        Try it live in the <Accent>playground</Accent>
      </>
    ),
    caption:
      'Paste a URL and see the exact metadata response before you write a line of PHP.',
    cta: {
      label: 'Open the sharing debugger',
      href: '/tools/sharing-debugger'
    }
  },

  faq: {
    title: 'PHP Metadata API FAQ',
    caption: (
      <>
        Everything PHP developers ask before integrating the Microlink metadata
        API.
      </>
    ),
    questions: [
      {
        question: 'Which metadata sources are covered?',
        answer: (
          <>
            <div>
              Open Graph, Twitter Cards, JSON-LD, oEmbed, microdata, RDFa and
              plain HTML tags, all merged and normalized into a single JSON
              response, so you never parse tag soup yourself.
            </div>
          </>
        )
      },
      {
        question: 'Do I need to install a Composer package?',
        answer: (
          <>
            <div>
              No. The examples use file_get_contents and the cURL extension that
              ship with PHP. If you already use Guzzle or Laravel’s HTTP client,
              the same request translates directly.
            </div>
          </>
        )
      },
      {
        question: 'What about tags rendered by JavaScript?',
        answer: (
          <>
            <div>
              Pass <code>prerender=true</code> and the page is rendered in a
              real browser before extraction, so tags injected by React, Vue or
              any client-side framework are captured too. Combine it with{' '}
              <code>waitForSelector</code> to wait for specific content.
            </div>
          </>
        )
      },
      {
        question: 'Are image and logo URLs ready to use?',
        answer: (
          <>
            <div>
              Yes. They come back as absolute URLs with relative paths already
              resolved, so you can put them straight in an <code>img</code> tag
              or store them as-is. They point to the original files, wherever
              the page hosts them.
            </div>
          </>
        )
      },
      {
        question: 'Is there a free tier or do I need an API key?',
        answer: (
          <>
            <div>
              Yes, and it is free: sign up for an API key and you get{' '}
              {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests per day with proxy,
              headers and ttl, no credit card. Add it as x-api-key and start
              extracting.
            </div>
            <div>
              When you need more volume, pick a paid plan: same key, bigger
              quota. See <Link href='/pricing'>pricing</Link> for the limits.
            </div>
          </>
        )
      },
      {
        question: 'How fresh is the metadata?',
        answer: (
          <>
            <div>
              Responses are cached at the edge with a sane default TTL, and you
              control freshness per request. See the{' '}
              <Link href='/docs/api/getting-started/overview'>
                API overview
              </Link>{' '}
              for cache parameters.
            </div>
          </>
        )
      }
    ]
  },

  cta: {
    title: (
      <>
        Start <Accent>extracting</Accent> in PHP
      </>
    ),
    caption: `Sign up for a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day with proxy, headers and ttl, no credit card. Send your first request and ship metadata in minutes.`,
    primary: {
      label: 'Get your free API key',
      cta: 'metadata-php:footer-cta'
    },
    secondary: {
      label: 'Read the API docs',
      href: '/docs/api/getting-started/overview'
    },
    badges: [
      'Free API key',
      `${FREE_PLAN_REQUESTS_PER_DAY} requests/day`,
      'No credit card'
    ]
  }
}

export default php
