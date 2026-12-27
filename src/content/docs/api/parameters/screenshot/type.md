---
title: 'screenshot › type'
description: 'Choose PNG, JPEG or WebP as the file format of your website screenshots. The Microlink CDN serves a smaller copy, as WebP to browsers that accept it.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <Type children='<string>'/><br/>
Default: <Type children="'png'"/><br/>
Values: <TypeContainer><Type children="'jpeg'"/> | <Type children="'png'"/> | <Type children="'webp'"/></TypeContainer>

It specifies the screenshot file type for the [screenshot](/docs/api/parameters/screenshot) over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', screenshot: { type: 'jpeg' } }} />

This query parameter just defines the file format to be used at asset generation. For JPEG or WebP output, pair it with [quality](/docs/api/parameters/screenshot/quality) to control compression. PNG and WebP keep transparency with [omitBackground](/docs/api/parameters/screenshot/omitBackground); JPEG does not. A WebP holds at most 16,383 pixels a side and a JPEG at most 65,535 (65,500 in some captures), so a taller [fullPage](/docs/api/parameters/screenshot/fullPage) capture fails with [EIMAGESIZE](/docs/api/basics/error-codes#eimagesize). Without [overlay](/docs/api/parameters/screenshot/overlay), PNG has no side limit.

Served through the [Microlink CDN](/blog/edge-cdn/), the asset is recompressed into a smaller, lossy copy, and browsers that send `image/webp` in their `accept` header get it as WebP. The first request for an asset returns the original file. For the exact pixels, download the asset once and keep that copy.
