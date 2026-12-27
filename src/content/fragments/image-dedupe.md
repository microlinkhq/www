With `dedupe`, a rule returns the largest copy of each image, in the place of the first one. The list has the URL of each image, without its dimensions or size.

- It needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [EDEDUPE](/docs/api/basics/error-codes#ededupe) before anything runs.
- It works on a list, so set `selectorAll` and an `attr` that holds the image URL, such as `src`. The request fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) on a rule without `selectorAll`, with `evaluate`, or with `markdown` or nested rules as its `attr`, and inside `page.extract`.
- It compares up to 50 images per request, over all the rules. The rest come back as they are.
- It compares colors, so the same product in red and in blue stays as two images.
- An image that cannot be compared is kept, such as an SVG, an animated image or one that does not load.
