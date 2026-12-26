`pattern` returns the whole text when the regular expression matches, and `null` when it does not. Without `^` and `$`, a match in any part of the text is enough.

The expression is a string of up to 1,000 characters in [RE2 syntax](https://github.com/google/re2/wiki/Syntax), which has no lookaround and no backreferences. An expression that breaks these rules fails the request with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery). To ignore upper and lower case, start it with `(?i)`.

The expressions of a request also share a size limit, and a large repetition such as `(abcdefghijk){1000}` goes over it. That request fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) too, so use fewer expressions or smaller repetitions.

The patterns of a request share a limit on how much text they can check. On a very long text the value can be `null` even when the expression matches, so point the rule at a small element instead of `body`.
