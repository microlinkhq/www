import React from 'react'

import { markdownLanding } from '../landing'

export default markdownLanding({
  lang: 'php',
  replaces: {
    browser: 'a headless browser',
    search: 'No headless browser, no readability pipeline to maintain.',
    hero: 'No headless browser, no readability pipeline, no servers to maintain.'
  },
  client: 'cURL',
  dependencies: 'PHP 8.0+, cURL extension or file_get_contents',
  keywords:
    'php url to markdown, url to markdown api, html to markdown php, llm ingestion php, rag pipeline web data, convert webpage to markdown php',
  quickstart: {
    builtWith: 'file_get_contents and the cURL extension that ship with PHP',
    firstCall:
      'A one-liner with file_get_contents: no Composer package to add.',
    convert: {
      language: 'php',
      title: 'convert.php',
      source: `<?php
$query = http_build_query([
  'url' => 'https://example.com',
  'markdown' => 'true',
  'meta' => 'false', // skip metadata extraction for a faster response
]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);

echo $res['data']['markdown'];`
    },
    scope: {
      language: 'php',
      title: 'scoped.php',
      source: `<?php
$query = http_build_query([
  'url' => 'https://example.com/blog/post',
  'markdown' => 'true',
  'markdown.selector' => 'article', // keep just the article body
  'meta' => 'false',
]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);

echo $res['data']['markdown'];`
    },
    render: {
      language: 'php',
      title: 'spa.php',
      source: `<?php
$query = http_build_query([
  'url' => 'https://app.example.com/docs',
  'markdown' => 'true',
  'markdown.selector' => 'main',
  'prerender' => 'true',        // render JS in a real browser first
  'waitForSelector' => 'main h1', // wait until the content exists
  'meta' => 'false',
]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);

echo $res['data']['markdown'];`
    },
    embed: {
      language: 'php',
      title: 'embed.php',
      source: `<?php
$query = http_build_query([
  'url' => 'https://example.com',
  'markdown' => 'true',
  'meta' => 'false',
  'embed' => 'markdown', // respond with text/markdown instead of JSON
]);

$markdown = file_get_contents("https://api.microlink.io?$query");

file_put_contents('page.md', $markdown);`
    }
  },
  embed: {
    readyTo: 'write into a file or a prompt',
    send: 'Pipe',
    handyFor: 'piping into files, queues, or prompts'
  },
  framework: {
    uses: 'A Laravel route, a Symfony controller, or a WordPress shortcode',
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

// GET /markdown?url=https://example.com
Route::get('/markdown', function () {
    $res = Http::get('https://api.microlink.io', [
        'url' => request('url'),
        'markdown' => 'true',
        'meta' => 'false',
    ]);

    return response($res['data']['markdown'])
        ->header('Content-Type', 'text/markdown');
});`
        }
      },
      {
        id: 'symfony',
        label: 'Symfony',
        code: {
          language: 'php',
          title: 'MarkdownController.php',
          source: `<?php
namespace App\\Controller;

use Symfony\\Component\\HttpFoundation\\Response;
use Symfony\\Component\\Routing\\Annotation\\Route;
use Symfony\\Contracts\\HttpClient\\HttpClientInterface;

class MarkdownController
{
    // GET /markdown?url=https://example.com
    #[Route('/markdown')]
    public function convert(HttpClientInterface $client): Response
    {
        $res = $client->request('GET', 'https://api.microlink.io', [
            'query' => [
                'url' => $_GET['url'],
                'markdown' => 'true',
                'meta' => 'false',
                'embed' => 'markdown',
            ],
        ]);

        return new Response(
            $res->getContent(),
            200,
            ['Content-Type' => 'text/markdown']
        );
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
// [microlink_markdown url="https://example.com"]
add_shortcode('microlink_markdown', function ($atts) {
    $endpoint = add_query_arg([
        'url' => $atts['url'],
        'markdown' => 'true',
        'meta' => 'false',
    ], 'https://api.microlink.io');

    $res = wp_remote_get($endpoint);
    $body = json_decode(wp_remote_retrieve_body($res), true);

    return esc_html($body['data']['markdown']);
});`
        }
      },
      {
        id: 'php',
        label: 'Plain PHP',
        code: {
          language: 'php',
          title: 'markdown.php',
          source: `<?php
// php markdown.php https://example.com
$query = http_build_query([
  'url' => $argv[1],
  'markdown' => 'true',
  'meta' => 'false',
]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);

echo $res['data']['markdown'];`
        }
      }
    ]
  },
  comparison: {
    diy: 'Rolling your own means fetching HTML, running a readability extractor, converting to markdown, and adding a headless browser when a page needs JavaScript.',
    pipeline:
      'Fetch HTML, then chain a readability + markdown converter yourself',
    browser:
      'JavaScript-rendered pages need Panther or a Node sidecar with Playwright',
    memory: 'Each browser eats hundreds of MB of RAM per worker',
    request: 'One HTTP request: cURL or file_get_contents, no extension to add',
    runsOn: 'Runs anywhere: shared hosting, serverless, containers, your laptop'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a script to a Laravel app',
    noBrowser: 'No headless browser to install or keep patched.',
    dependencies: {
      title: 'cURL or file_get_contents',
      description:
        'Use the bundled cURL extension or a one-line file_get_contents: it is a plain HTTP GET, with no Composer package required.'
    },
    frameworks:
      'Drop it into Laravel, Symfony, or WordPress as a route, controller, or shortcode in a few lines.'
  },
  faq: {
    browser: 'Do I need a headless browser?',
    install: {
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
    hosting: {
      question: 'Does it run on shared hosting or serverless?',
      answer: (
        <>
          <div>
            Yes. Because there is no browser binary to ship, it works on shared
            hosting, serverless functions, and containers alike: a plain HTTPS
            call with nothing to compile.
          </div>
        </>
      )
    }
  }
})
