import React from 'react'
import { CDN_EDGES } from 'helpers/cdn-edges'
import { Link } from 'components/elements/Link'
import { authenticationAnswer } from 'components/pages/pdf/lang/authentication-answer'
import { ACCENT } from 'components/pages/pdf/shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

const Accent = ({ children }) => (
  <span style={{ color: ACCENT }}>{children}</span>
)

const PAGE_URL = 'https://microlink.io/pdf/csharp'
const OG_IMAGE = 'https://cdn.microlink.io/banner/pdf.jpeg'

export const QUICKSTART_SOURCE = `using System.Text.Json;

var json = await new HttpClient().GetStringAsync(
    "https://api.microlink.io?url=https://example.com&pdf=true&meta=false");

Console.WriteLine(JsonDocument.Parse(json).RootElement
    .GetProperty("data").GetProperty("pdf").GetProperty("url"));`

export const HELPER_SOURCE = `using System.Text.Json;

public sealed class MicrolinkException(string message) : Exception(message);

public static class Microlink
{
    const string Endpoint = "https://api.microlink.io";

    static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(120) };

    public static async Task<string> PdfUrlAsync(
        string target, CancellationToken cancellationToken = default)
    {
        var query = $"url={Uri.EscapeDataString(target)}&pdf=true&meta=false";
        using var request = new HttpRequestMessage(HttpMethod.Get, $"{Endpoint}/?{query}");

        HttpResponseMessage response;
        try
        {
            response = await Http.SendAsync(request, cancellationToken);
        }
        catch (TaskCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            throw new MicrolinkException("microlink: timeout");
        }

        using (response)
        {
            JsonDocument payload;
            try
            {
                payload = JsonDocument.Parse(
                    await response.Content.ReadAsStringAsync(cancellationToken));
            }
            catch (JsonException)
            {
                throw new MicrolinkException(
                    $"microlink: {(int)response.StatusCode}: invalid JSON");
            }

            using (payload)
            {
                var root = payload.RootElement;
                if (!response.IsSuccessStatusCode)
                {
                    var message = root.TryGetProperty("message", out var value)
                        ? value.GetString()
                        : response.ReasonPhrase;
                    throw new MicrolinkException(
                        $"microlink: {(int)response.StatusCode}: {message}");
                }

                if (root.TryGetProperty("data", out var data)
                    && data.TryGetProperty("pdf", out var pdf)
                    && pdf.TryGetProperty("url", out var url))
                {
                    return url.GetString()!;
                }

                throw new MicrolinkException("microlink: no pdf url in response");
            }
        }
    }
}`

export const OPTIONS_SOURCE = `public static class PdfOptions
{
    public static string Query(string target) => string.Join("&",
        new Dictionary<string, string>
        {
            ["url"] = target,
            ["pdf.format"] = "A4",       // A0-A6 | Letter | Legal | Tabloid
            ["pdf.margin"] = "0.35cm",   // cm, mm, in or px
            ["pdf.landscape"] = "false", // portrait (default) | landscape
            ["pdf.scale"] = "1",         // zoom the rendering, 0.1 to 2
            ["mediaType"] = "print",     // print stylesheets (default) | screen
            ["meta"] = "false"
        }.Select(param => $"{param.Key}={Uri.EscapeDataString(param.Value)}"));
}`

export const SAVE_SOURCE = `public static class PdfFile
{
    static readonly HttpClient Http = new();

    public static async Task<string> SaveAsync(
        string target, string path = "document.pdf",
        CancellationToken cancellationToken = default)
    {
        var pdfUrl = await Microlink.PdfUrlAsync(target, cancellationToken);

        using var response = await Http.GetAsync(
            pdfUrl, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
        response.EnsureSuccessStatusCode();

        await using var file = File.Create(path);
        await response.Content.CopyToAsync(file, cancellationToken);

        return path;
    }
}`

export const SEND_CALL = 'Http.SendAsync(request, cancellationToken)'

export const AUTH_HEADER_LINE =
  'request.Headers.Add("x-api-key", Environment.GetEnvironmentVariable("MICROLINK_API_KEY"));'

const csharp = {
  lang: 'csharp',
  label: 'C#',

  meta: {
    title: 'C# HTML to PDF API for .NET without a browser',
    description:
      'Convert any URL to a pixel-perfect PDF in C# with one HTTP request. No wkhtmltopdf, no PuppeteerSharp, no NuGet package. Works with ASP.NET Core.',
    image: OG_IMAGE,
    structured: [
      {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        '@id': `${PAGE_URL}#article`,
        headline: 'HTML to PDF API for C#',
        name: 'HTML to PDF API for C#',
        description:
          'A developer guide to converting web pages to PDF programmatically in C# over the Microlink REST API: request, convert, ASP.NET Core integration, and background services without running wkhtmltopdf or a headless browser.',
        url: PAGE_URL,
        image: OG_IMAGE,
        inLanguage: 'en',
        proficiencyLevel: 'Beginner',
        dependencies: '.NET 8+, base class library only',
        keywords:
          'c# html to pdf, html to pdf c#, url to pdf c#, convert html to pdf .net, asp.net core pdf, dinktopdf alternative, puppeteersharp pdf alternative',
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
          name: 'Microlink PDF API',
          url: 'https://microlink.io/pdf',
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
            name: 'PDF API',
            item: 'https://microlink.io/pdf'
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'C#',
            item: PAGE_URL
          }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        '@id': `${PAGE_URL}#howto`,
        name: 'How to convert a URL to PDF in C#',
        description:
          'Convert any URL into a PDF document in C# with one HTTP request to the Microlink API in three steps.',
        tool: [
          { '@type': 'HowToTool', name: '.NET' },
          { '@type': 'HowToTool', name: 'HttpClient' }
        ],
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Send the request',
            text: 'Make an HTTP GET to api.microlink.io with the url and pdf parameters.',
            url: `${PAGE_URL}#quickstart`
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Read the PDF URL',
            text: 'Parse the JSON response with System.Text.Json and read the hosted document from data.pdf.url.'
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Use the PDF URL',
            text: 'Redirect your users to the hosted document or stream it to disk.'
          }
        ]
      }
    ]
  },

  breadcrumb: [{ label: 'PDF API', href: '/pdf' }, { label: 'C#' }],

  hero: {
    title: (
      <>
        <Accent>C#</Accent> HTML to PDF API
      </>
    ),
    subtitle:
      'Convert any URL into a pixel-perfect PDF with one HTTP request in C#. No wkhtmltopdf binary, no Chromium download, no servers to maintain.',
    primaryCta: { label: 'Get your free API key', cta: 'pdf-csharp:primary' },
    secondaryCta: {
      label: 'Read the docs',
      href: '/docs/guides/pdf'
    }
  },

  quickstart: {
    title: (
      <>
        Convert a URL to <Accent>PDF</Accent> in C#
      </>
    ),
    caption:
      'No NuGet package and no browser binaries. The Microlink REST API turns any URL into a hosted PDF with a single HTTP GET. Everything below is the base class library: HttpClient and System.Text.Json.',
    steps: [
      {
        title: 'Skip the project file',
        description:
          'Since .NET 10, dotnet run takes a single .cs file, so there is no csproj to create. Save this as pdf.cs, run it, and a hosted PDF URL comes back.',
        code: {
          language: 'csharp',
          title: 'pdf.cs',
          source: QUICKSTART_SOURCE
        }
      },
      {
        title: 'Convert any URL',
        description:
          'Point it at a page, ask for a PDF, and read the hosted document URL out of the JSON response. One static HttpClient carries the timeout and reuses connections. This class is reused everywhere below.',
        code: {
          language: 'csharp',
          title: 'Microlink.cs',
          source: HELPER_SOURCE
        }
      },
      {
        title: 'Customize the document',
        description:
          'Paper format, margins, orientation, and print CSS are all query params. Swap this query into the request. Nested options use dot notation, so pdf.format maps to the format field.',
        code: {
          language: 'csharp',
          title: 'PdfOptions.cs',
          source: OPTIONS_SOURCE
        }
      },
      {
        title: 'Stream it to disk',
        description:
          'The response is a hosted PDF URL on a global CDN. Copy it into a file with a second request that streams the body, or hand the URL straight to your view.',
        code: {
          language: 'csharp',
          title: 'PdfFile.cs',
          source: SAVE_SOURCE
        }
      }
    ]
  },

  framework: {
    title: (
      <>
        Drop it into your <Accent>app</Accent>
      </>
    ),
    caption:
      'An endpoint, a controller, or a background service: the same request ' +
      'becomes your own PDF endpoint, ready for invoice downloads, nightly ' +
      'reports, and export views in ASP.NET Core.',
    examples: [
      {
        id: 'minimal-api',
        label: 'Minimal API',
        code: {
          language: 'csharp',
          title: 'Program.cs',
          source: `// GET /pdf?url=https://example.com
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapGet("/pdf", async (string url, CancellationToken cancellationToken) =>
{
    try
    {
        return Results.Redirect(await Microlink.PdfUrlAsync(url, cancellationToken));
    }
    catch (MicrolinkException e)
    {
        return Results.Problem(e.Message, statusCode: StatusCodes.Status502BadGateway);
    }
});

app.Run();`
        }
      },
      {
        id: 'controller',
        label: 'MVC controller',
        code: {
          language: 'csharp',
          title: 'Controllers/PdfController.cs',
          source: `using Microsoft.AspNetCore.Mvc;

// GET /pdf?url=https://example.com
[ApiController]
[Route("pdf")]
public class PdfController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(string url, CancellationToken cancellationToken)
    {
        try
        {
            return Redirect(await Microlink.PdfUrlAsync(url, cancellationToken));
        }
        catch (MicrolinkException e)
        {
            return Problem(e.Message, statusCode: StatusCodes.Status502BadGateway);
        }
    }
}`
        }
      },
      {
        id: 'worker',
        label: 'Background service',
        code: {
          language: 'csharp',
          title: 'InvoicePdfWorker.cs',
          source: `using System.Threading.Channels;

// await queue.Writer.WriteAsync(invoice.PublicUrl);
public class InvoicePdfWorker(
    Channel<string> queue, ILogger<InvoicePdfWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await foreach (var url in queue.Reader.ReadAllAsync(stoppingToken))
        {
            try
            {
                var pdfUrl = await Microlink.PdfUrlAsync(url, stoppingToken);
                logger.LogInformation("{Url} -> {PdfUrl}", url, pdfUrl);
            }
            catch (MicrolinkException e)
            {
                logger.LogError("{Url}: {Error}", url, e.Message);
            }
        }
    }
}`
        }
      }
    ],
    footnote: {
      text: 'Every tab reuses the quickstart class:',
      code: 'await Microlink.PdfUrlAsync(url)'
    }
  },

  comparison: {
    title: (
      <>
        Deploy an app, not a <Accent>browser</Accent>
      </>
    ),
    caption:
      'Rendering a web page to PDF from .NET means wrapping a native binary, downloading Chromium next to your app, or drawing the document in code. The API gives you a real browser rendering engine without any of the infrastructure.',
    columns: [
      {
        tone: 'negative',
        heading: 'Self-hosted PDF tooling',
        points: [
          'DinkToPdf wraps wkhtmltopdf, archived upstream, plus a native library per OS',
          'PuppeteerSharp and Playwright download and drive a Chromium you keep patched',
          'QuestPDF builds documents from C# code, never from a URL',
          'Each browser eats hundreds of MB of RAM; App Service instances crash under load',
          'Fonts, emoji, and modern CSS break differently on Windows and Linux hosts'
        ]
      },
      {
        tone: 'positive',
        heading: 'Microlink for C#',
        points: [
          'One HTTP request: HttpClient and System.Text.Json, no NuGet package',
          'Runs anywhere .NET runs: ASP.NET Core, a worker, Azure Functions, your laptop',
          'Autoscaled managed browser fleet with a 99.9% uptime SLA on paid plans',
          `Sub-second cached responses from ${CDN_EDGES} edge locations`,
          'A0-A6, Letter, Legal & Tabloid (set as plain query params)',
          'Print stylesheets, custom CSS & DOM interaction, no extra deps'
        ]
      }
    ]
  },

  features: {
    title: (
      <>
        Built for the way you write <Accent>C#</Accent>.
      </>
    ),
    caption: (
      <>
        A REST API that feels native in .NET: one awaited call, JSON back, and
        at home anywhere from a minimal API to a hosted service. Read the{' '}
        <Link href='/docs/guides/pdf'>PDF guide</Link> to go deeper.
      </>
    ),
    items: [
      {
        title: 'No Binaries to Install',
        description:
          'Skip wkhtmltopdf and its native libraries. There is no rendering engine to download, patch, or keep in sync across Windows and Linux.'
      },
      {
        title: 'Base Class Library Only',
        description:
          'HttpClient sends the request and System.Text.Json reads the response. No NuGet package to add and no native dependency to ship.'
      },
      {
        title: 'Async All the Way',
        description:
          'Every call is awaitable and takes a CancellationToken, so an aborted request in ASP.NET Core stops waiting on the PDF too.'
      },
      {
        title: 'Smaller Containers',
        description:
          'No Chromium layer in the image. Containers stay small, which keeps cold starts on Azure Container Apps and App Service short.'
      },
      {
        title: 'Real Browser Rendering',
        description:
          'Pages render in Headless Chrome, so JavaScript-driven dashboards and charts come out right, the blind spot of PDF builders that never run scripts.'
      },
      {
        title: 'Zero Infrastructure',
        description:
          'No browser to pin to a driver version and no browser pool inside your app. Your service stays a plain HTTP client.'
      },
      {
        title: 'Custom Paper & Layout',
        description:
          'Every layout option is a query param: pdf.format, pdf.margin, pdf.landscape, pdf.scale, and pdf.pageRanges.'
      },
      {
        title: 'Screen & Print Media',
        description:
          'Print stylesheets apply by default. Set mediaType to screen in the same query to keep the on-screen layout instead.'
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
      'Paste a URL and see the exact API request before you write a line of C#.',
    cta: {
      label: 'Open the PDF tool',
      href: '/tools/website-to-pdf'
    }
  },

  faq: {
    title: 'C# PDF FAQ',
    caption: (
      <>
        What .NET developers ask before integrating. For formats, limits, and
        SLA, see the <Link href='/pdf'>PDF API overview</Link>.
      </>
    ),
    questions: [
      {
        question: 'Do I need wkhtmltopdf or a Chromium download?',
        answer: (
          <>
            <div>
              No. It is a plain HTTP request to the Microlink API. There is no
              binary to install next to your app and no browser to download on
              first run. The Headless Chrome fleet runs on Microlink&apos;s
              side.
            </div>
            <div>
              That matters most for <code>DinkToPdf</code> users: it wraps
              wkhtmltopdf, which is archived upstream and no longer maintained.
            </div>
          </>
        )
      },
      {
        question: 'Do I need a NuGet package?',
        answer: (
          <>
            <div>
              No. <code>HttpClient</code> sends the request and{' '}
              <code>System.Text.Json</code> parses the response. Both ship with
              .NET, so the project file does not change.
            </div>
            <div>
              In ASP.NET Core you can register the client through{' '}
              <code>IHttpClientFactory</code> instead of the static instance;
              the request is an ordinary <code>GET</code> either way.
            </div>
          </>
        )
      },
      {
        question: 'Can I pass an HTML string instead of a URL?',
        answer: (
          <>
            <div>
              No. The API renders a URL, so the page has to be reachable from
              the internet. For an invoice or a report, serve it from your app
              at a URL, with a signed or expiring link if it is private, and
              pass that URL.
            </div>
            <div>
              The upside is that what you get is exactly what a browser shows:
              your own CSS, fonts, and scripts, with print stylesheets applied
              by default.
            </div>
          </>
        )
      },
      {
        question: 'Should I call it from a background service?',
        answer: (
          <>
            <div>
              For bulk work, yes. Rendering happens on Microlink&apos;s side,
              but each request still waits on the network, so a{' '}
              <code>BackgroundService</code> keeps request threads free. See the
              background service tab above.
            </div>
            <div>
              Each conversion is an independent stateless request, so workers
              can run in parallel. Check the{' '}
              <Link href='/docs/api/basics/rate-limit'>rate limit</Link> docs
              before fanning out widely.
            </div>
          </>
        )
      },
      {
        question: 'How do I authenticate from C#?',
        answer: authenticationAnswer({
          wrapper: 'class',
          sendCall: SEND_CALL,
          headerLine: AUTH_HEADER_LINE
        })
      },
      {
        question: 'How do I set a timeout?',
        answer: (
          <>
            <div>
              Two ways, the way the class above does it:{' '}
              <code>HttpClient.Timeout</code> caps every request at 120 seconds,
              and the <code>CancellationToken</code> stops waiting as soon as
              the caller goes away.
            </div>
            <div>
              Rendering happens on Microlink&apos;s side, so your app only ever
              waits on the network, never on a browser it has to start itself.
            </div>
          </>
        )
      }
    ]
  },

  cta: {
    title: (
      <>
        Start <Accent>converting</Accent> in C#
      </>
    ),
    caption: `Sign up for a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day with proxy, headers and ttl, no credit card. Paste the class into your project and ship a PDF today.`,
    primary: {
      label: 'Get your free API key',
      cta: 'pdf-csharp:footer-cta'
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

export default csharp
