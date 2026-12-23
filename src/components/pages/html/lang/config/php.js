import React from 'react'

import { htmlLanding } from '../landing'

export default htmlLanding({
  lang: 'php',
  client: 'cURL',
  dependencies: 'PHP 8+, no Composer package required',
  keywords:
    'php html api, html api, get html from url php, render html api, scrape html php, website to html php',
  quickstart: {
    builtWith: 'the file_get_contents and cURL that ship with PHP',
    firstCall:
      'A few lines of plain PHP: no Composer package, no Chromium download.',
    extract: {
      language: 'php',
      title: 'fetch.php',
      source: `<?php
$query = http_build_query([
  'url' => 'https://microlink.io',
  'data.html.attr' => 'html'
]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);
$data = $res['data'];

echo strlen($data['html']);        // full rendered document
echo substr($data['html'], 0, 15); // '<!DOCTYPE html>'`
    },
    scope: {
      language: 'php',
      title: 'selector.php',
      source: `<?php
$query = http_build_query([
  'url' => 'https://microlink.io/blog',
  'data.html.attr' => 'html',
  'data.html.selector' => 'main' // only the <main> subtree
]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);

// No nav, no footer, just the content you asked for
echo $res['data']['html'];`
    },
    render: {
      language: 'php',
      title: 'spa.php',
      source: `<?php
$query = http_build_query([
  'url' => 'https://app.example.com',
  'data.html.attr' => 'html',
  'prerender' => 'true',          // render JS in a real browser first
  'waitForSelector' => 'h1'       // capture only when the content exists
]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);

echo $res['data']['html'];`
    },
    embed: {
      language: 'php',
      title: 'raw.php',
      source: `<?php
$query = http_build_query([
  'url' => 'https://microlink.io',
  'data.html.attr' => 'html',
  'embed' => 'html' // respond with text/html, no JSON
]);

$html = file_get_contents("https://api.microlink.io?$query");
// ready to serve or store`
    }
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

// GET /render?url=https://microlink.io
Route::get('/render', function () {
    $data = Http::get('https://api.microlink.io', [
        'url' => request('url'),
        'data.html.attr' => 'html',
    ])->json('data');

    return response($data['html'])->header('Content-Type', 'text/html');
});`
        }
      },
      {
        id: 'symfony',
        label: 'Symfony',
        code: {
          language: 'php',
          title: 'src/Controller/RenderController.php',
          source: `<?php
use Symfony\\Component\\HttpFoundation\\Response;
use Symfony\\Component\\Routing\\Attribute\\Route;
use Symfony\\Contracts\\HttpClient\\HttpClientInterface;

class RenderController
{
    #[Route('/render')]
    public function show(HttpClientInterface $http): Response
    {
        $data = $http->request('GET', 'https://api.microlink.io', [
            'query' => [
                'url' => 'https://microlink.io',
                'data.html.attr' => 'html',
            ],
        ])->toArray()['data'];

        return new Response($data['html'], 200, [
            'Content-Type' => 'text/html',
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
// Render any URL inside a template or shortcode
add_shortcode('rendered_html', function ($atts) {
    $res = wp_remote_get(add_query_arg([
        'url' => $atts['url'],
        'data.html.attr' => 'html',
    ], 'https://api.microlink.io'));

    $data = json_decode(wp_remote_retrieve_body($res), true)['data'];
    return $data['html'];
});`
        }
      },
      {
        id: 'php',
        label: 'Plain PHP',
        code: {
          language: 'php',
          title: 'html.php',
          source: `<?php
// php html.php https://microlink.io
$query = http_build_query([
  'url' => $argv[1],
  'data.html.attr' => 'html'
]);

$res = json_decode(file_get_contents("https://api.microlink.io?$query"), true);

echo $res['data']['html'];`
        }
      }
    ]
  },
  comparison: {
    diy: 'Rolling your own means running a headless Chromium next to PHP-FPM, writing per-site wait logic, and fighting antibot walls.'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a script to a WordPress theme',
    dependencies: {
      title: 'No Composer Package',
      description:
        'file_get_contents and cURL ship with PHP, so the examples work with nothing to install and no browser to manage.'
    },
    frameworks:
      'Drop it into Laravel, Symfony, or WordPress as a route, controller or shortcode.'
  },
  faq: {
    install: {
      question: 'Do I need to install a package or a browser?',
      answer: (
        <>
          <div>
            No. The examples use file_get_contents and the cURL extension that
            ship with PHP, and rendering runs on Microlink: no headless Chromium
            next to PHP-FPM.
          </div>
        </>
      )
    }
  }
})
