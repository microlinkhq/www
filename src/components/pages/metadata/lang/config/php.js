import React from 'react'

import { metadataLanding } from '../landing'

export default metadataLanding({
  lang: 'php',
  client: 'cURL',
  dependencies: 'PHP 8.0+, cURL extension or file_get_contents',
  keywords:
    'php metadata api, website metadata api, url metadata php, open graph parser php, link preview api, url preview php',
  quickstart: {
    builtWith: 'file_get_contents and the cURL extension that ship with PHP',
    firstCall:
      'A one-liner with file_get_contents, no Composer package to add.',
    extract: {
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
    },
    fields: {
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
    },
    render: {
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
    },
    linkPreview: {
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
  },
  framework: {
    uses: 'A Laravel route, a Symfony controller, or a WordPress shortcode',
    purpose: 'link previews and embeds',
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
    diy: 'Rolling your own means fetching HTML, parsing Open Graph and Twitter Cards with DOMDocument, merging JSON-LD and oEmbed, and adding Panther for JavaScript-injected tags.',
    request: 'One HTTP request: cURL or file_get_contents, no extension to add'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a script to a Laravel app',
    dependencies: {
      title: 'cURL or file_get_contents',
      description:
        'Use the bundled cURL extension or a one-line file_get_contents. It is a plain HTTP GET, with no Composer package required.'
    },
    frameworks:
      'Drop it into Laravel, Symfony, or WordPress as a route, controller, or shortcode in a few lines.'
  },
  faq: {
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
    }
  }
})
