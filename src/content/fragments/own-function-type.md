The function gets the value the rule read and returns the final one. Write it as an arrow function or a function expression, `async` or not.

- It needs an [API key](/docs/api/basics/authentication), and the free one works. Without one, the request fails with [ETYPE](/docs/api/basics/error-codes#etype) before anything runs.
- With `selectorAll`, it runs once per value. In [nested rules](/docs/sdk/methods/extract/attr#nested-rules), set it on each field inside `attr`.
- Without a `selector` or `selectorAll`, it gets the whole page as `attr` reads it. With `attr` set to `json`, that is the parsed JSON, not text.
- It runs plain JavaScript, without `fetch`, `require` or access to the page.
- When it throws or returns `null`, `undefined`, `NaN` or an empty string, array or object, the next [fallback rule](/docs/sdk/methods/extract#fallback-rules) runs. With none left, the field is `null`, and a `selectorAll` list leaves that value out. `false` and `0` are values.
- In nested rules, a field or list item where it throws or returns `null`, `undefined` or `NaN` stays there as `null`, and an empty string, array or object stays as returned.
- The request fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) when the code is not a single function or is over 4,096 characters, and on a rule with `evaluate`, or with `markdown` or nested rules as its `attr`. In a [function](/docs/api/parameters/function), `page.extract` refuses it too: convert the value in your code.

All the functions of a request share these limits:

| Limit | Value |
| --- | --- |
| Code | 4,096 characters |
| Values | 1,000, and 2 MB in total |
| Time | 500 ms per value, 2 seconds in total |
| Memory | 64 MB |
| Result | 100 KB of JSON and 100 nested levels per value, 2 MB in total |

Past any limit but the code one, the function fails and `warnings` says why.
