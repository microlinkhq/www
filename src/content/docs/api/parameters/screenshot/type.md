---
title: 'screenshot › type'
description: 'Choose PNG, JPEG or WebP as the file format of your website screenshots, with quality control for JPEG and WebP and transparency for PNG and WebP.'
---

import { MultiCodeEditorInteractive } from 'components/markdown/MultiCodeEditorInteractive'
import { Type, TypeContainer } from 'components/markdown/Type'

Type: <Type children='<string>'/><br/>
Default: <Type children="'png'"/><br/>
Values: <TypeContainer><Type children="'jpeg'"/> | <Type children="'png'"/> | <Type children="'webp'"/></TypeContainer>

It specifies the screenshot file type for the [screenshot](/docs/api/parameters/screenshot) over the target [url](/docs/api/parameters/url).

<MultiCodeEditorInteractive mqlCode={{ url: 'https://microlink.io', screenshot: { type: 'jpeg' } }} />

This query parameter just defines the file format to be used at asset generation. For JPEG or WebP output, pair it with [quality](/docs/api/parameters/screenshot/quality) to control compression. PNG and WebP keep transparency with [omitBackground](/docs/api/parameters/screenshot/omitBackground); JPEG does not. A WebP holds at most 16,383 pixels a side, so a taller [fullPage](/docs/api/parameters/screenshot/fullPage) capture fails with [EIMAGESIZE](/docs/api/basics/error-codes#eimagesize).

The asset is served in the format you choose, whatever the device or browser that requests it. Use `webp` for a smaller file.
